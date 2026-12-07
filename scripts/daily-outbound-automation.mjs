#!/usr/bin/env node
/**
 * TECHPYRE STUDIO · AUTOMAZIONE GIORNALIERA B2B OUTBOUND (`daily-outbound-automation.mjs`)
 * Architettura unificata, idempotente e protetta da lockfile/circuit-breaker (Lun-Ven 08:30-17:30 Europe/Rome):
 *   FASE 0/6 · Triage IMAP Read-Only (bounce permanenti, disiscrizioni, ticket bot, nuovi HOT_LEAD)
 *   FASE 1/6 · Single-Pass DB Audit & CMO Conversion Priority Queue (Step 1..4)
 *   FASE 2/6 · Follow-Up Sequences (Step 2 -> Step 3 -> Step 4) con MX cache, demo HTTP 200 & checkpoint CRM
 *   FASE 3/6 · Scouting Dinamico CMO (680 combinazioni settore×provincia, cooldown 21g) + Step 1 in-memory
 *   FASE 4/6 · Sync CRM Finale (Excel + Google Drive + Notion)
 *   FASE 5/6 · Generazione Report Markdown Giornaliero (`reports/report-outbound-YYYY-MM-DD.md`)
 *   FASE 6/6 · Git Commit/Push selettivo (solo dati/asset/report outbound) + verifica reale Vercel Deploy
 *
 * Flag CLI supportati:
 *   --dry-run      Simula Fase 0 e Fase 1 senza inviare email, modificare file o fare push Git
 *   --force        Bypassa il controllo fascia oraria lavorativa (Lun-Ven 08:30-17:30 Roma)
 *   --skip-inbox   Salta il triage IMAP pre-run (Fase 0)
 *   --skip-git     Salta commit/push GitHub (Fase 6)
 *   --skip-deploy  Salta il comando Vercel CLI (Fase 6)
 */
import { spawnSync } from "child_process";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const ROOT_DIR = path.resolve(path.dirname(__filename), "..");
process.chdir(ROOT_DIR);

function ensureBundledCaNodeOptions(existing = "") {
  const trimmed = String(existing || "").trim();
  if (/(?:^|\s)--use-(?:bundled|openssl|system)-ca(?:\s|$)/.test(trimmed)) {
    return trimmed;
  }
  return trimmed ? `${trimmed} --use-bundled-ca` : "--use-bundled-ca";
}

if (!process.env.__TECHPYRE_DAILY_TSX) {
  const res = spawnSync("npx", ["tsx", __filename, ...process.argv.slice(2)], {
    stdio: "inherit",
    cwd: ROOT_DIR,
    env: {
      ...process.env,
      PATH: `/opt/homebrew/bin:/usr/local/bin:${process.env.PATH || ""}`,
      NODE_OPTIONS: ensureBundledCaNodeOptions(process.env.NODE_OPTIONS),
      __TECHPYRE_DAILY_TSX: "1",
    },
  });
  process.exit(res.status ?? 0);
}

// Carica variabili d'ambiente da .env.local
const envLocalPath = path.join(ROOT_DIR, ".env.local");
if (fs.existsSync(envLocalPath)) {
  const lines = fs.readFileSync(envLocalPath, "utf-8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx > 0) {
      const k = trimmed.slice(0, eqIdx).trim();
      const v = trimmed
        .slice(eqIdx + 1)
        .trim()
        .replace(/^["']|["']$/g, "");
      if (!process.env[k]) process.env[k] = v;
    }
  }
}

const {
  runAutonomousScout,
  isHardBlockedEmail,
  migrateOldLeadConfig,
} = await import("../src/lib/scoutService.ts");

const { listAllLeadConfigs, loadLeadConfig, saveLeadConfig } = await import(
  "../src/lib/leadsStorage.ts"
);

const {
  sendLeadOutreach,
  getOutreachHistory,
  checkRomeBusinessHours,
} = await import("../src/lib/emailService.ts");

const {
  OUTBOUND_POLICY,
  buildPrioritizedKeywordQueue,
  computeLeadConversionPriority,
  isInternalAuditUserAgent,
  loadScoutKeywordState,
  recordKeywordOutcome,
  resolveSequenceStepForQuota,
  saveScoutKeywordState,
} = await import("../src/lib/outboundStrategy.ts");

const { syncInboundMailbox } = await import("../src/lib/inboundSync.ts");
const { generateExcelCrm } = await import("./export-excel-crm.mjs");

const LOCK_FILE_PATH = "/tmp/techpyre-daily-outbound.lock";
const OUTBOUND_GIT_PATHS = [
  "src/data/leads",
  "src/data/lead-artifacts",
  "src/data/outreach-history.json",
  "src/data/scout-keyword-state.json",
  "src/data/inbound-sync-state.json",
  "src/data/notion-sync-state.json",
  "public/leads",
  "TechPyre_Outbound_CRM.xlsx",
  "reports",
];

const mxCache = new Map();

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isPidAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

function acquireProcessLock() {
  if (fs.existsSync(LOCK_FILE_PATH)) {
    try {
      const existing = JSON.parse(fs.readFileSync(LOCK_FILE_PATH, "utf-8"));
      if (isPidAlive(Number(existing?.pid))) {
        throw new Error(
          `Automazione già in esecuzione (PID ${existing.pid}, avviata il ${existing.startedAt || "n/d"}). Uscita sicura per evitare invii duplicati.`
        );
      }
      // Lock stale di un processo terminato: bonifica sicura
      fs.unlinkSync(LOCK_FILE_PATH);
    } catch (err) {
      if (err instanceof Error && err.message.includes("Automazione già in esecuzione")) {
        throw err;
      }
      try {
        fs.unlinkSync(LOCK_FILE_PATH);
      } catch {}
    }
  }
  const payload = JSON.stringify({
    pid: process.pid,
    startedAt: new Date().toISOString(),
  });
  fs.writeFileSync(LOCK_FILE_PATH, payload, { flag: "wx", encoding: "utf-8" });
}

function releaseProcessLock() {
  try {
    if (!fs.existsSync(LOCK_FILE_PATH)) return;
    const existing = JSON.parse(fs.readFileSync(LOCK_FILE_PATH, "utf-8"));
    if (Number(existing?.pid) === process.pid) {
      fs.unlinkSync(LOCK_FILE_PATH);
    }
  } catch {
    // ignore
  }
}

function loadHumanDemoVisitsCounts() {
  const counts = new Map();
  try {
    const visitsPath = path.join(ROOT_DIR, "src", "data", "demo-visits.json");
    if (!fs.existsSync(visitsPath)) return counts;
    const raw = JSON.parse(fs.readFileSync(visitsPath, "utf-8"));
    if (raw && typeof raw === "object" && !Array.isArray(raw)) {
      for (const [slug, rec] of Object.entries(raw)) {
        const realVisits = Array.isArray(rec?.visits)
          ? rec.visits.filter((v) => !isInternalAuditUserAgent(v?.userAgent)).length
          : 0;
        if (realVisits > 0) counts.set(slug, realVisits);
      }
    }
  } catch {
    // ignore
  }
  return counts;
}

function loadPreflightKeywordMap() {
  const kwMap = new Map();
  try {
    const artifactsDir = path.join(ROOT_DIR, "src", "data", "lead-artifacts");
    if (!fs.existsSync(artifactsDir)) return kwMap;
    for (const slug of fs.readdirSync(artifactsDir)) {
      const pfPath = path.join(artifactsDir, slug, "preflight.json");
      if (!fs.existsSync(pfPath)) continue;
      try {
        const pf = JSON.parse(fs.readFileSync(pfPath, "utf-8"));
        if (pf?.searchKeyword) kwMap.set(slug, String(pf.searchKeyword));
      } catch {
        // ignore
      }
    }
  } catch {
    // ignore
  }
  return kwMap;
}

async function isLiveDemoReachable(slug) {
  try {
    const res = await fetch(`https://www.techpyre.eu/demo/${encodeURIComponent(slug)}`, {
      method: "HEAD",
      redirect: "follow",
      signal: AbortSignal.timeout(6000),
    });
    return { ok: res.status === 200, reason: `HTTP ${res.status}` };
  } catch (err) {
    const detail = err?.cause?.code || err?.cause?.message || err?.message || "errore rete";
    return { ok: false, reason: detail };
  }
}

async function hasValidMxRecord(email) {
  if (!email || !email.includes("@")) return false;
  const domain = email.split("@")[1]?.trim().toLowerCase();
  if (!domain) return false;
  if (mxCache.has(domain)) return mxCache.get(domain);
  try {
    const res = await fetch(
      `https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=MX`,
      { signal: AbortSignal.timeout(3500) }
    );
    if (!res.ok) return true;
    const data = await res.json();
    const ok =
      Array.isArray(data?.Answer) &&
      data.Answer.some((a) => a.type === 15 && a.data && a.data !== "0 .");
    mxCache.set(domain, ok);
    return ok;
  } catch {
    return true;
  }
}

function summarizeTiers(list) {
  const acc = {};
  for (const item of list) {
    const tier = item.nicheTier || "OTHER";
    acc[tier] = (acc[tier] || 0) + 1;
  }
  return acc;
}

function buildEligibilityQueues({
  demoVisitsCounts,
  preflightKeywordMap,
  persistMigration,
}) {
  const all = listAllLeadConfigs();
  const history = getOutreachHistory();

  const sentStepMap = new Map();
  const sentEmailStep1 = new Set();
  const sentEmailStep2 = new Set();
  const sentEmailStep3 = new Set();
  const sentEmailStep4 = new Set();
  const step1SentAtMap = new Map();
  const step2SentAtMap = new Map();
  const step3SentAtMap = new Map();

  for (const h of history) {
    const s = resolveSequenceStepForQuota(h);
    if (!s) continue;
    const prev = sentStepMap.get(h.slug) || 0;
    if (s > prev) sentStepMap.set(h.slug, s);

    const rec = String(h.recipient || "").trim().toLowerCase();
    if (rec && s >= 1) sentEmailStep1.add(rec);
    if (rec && s >= 2) sentEmailStep2.add(rec);
    if (rec && s >= 3) sentEmailStep3.add(rec);
    if (rec && s >= 4) sentEmailStep4.add(rec);

    const ts = new Date(h.sentAt || 0).getTime();
    if (s === 1 && !step1SentAtMap.has(h.slug)) step1SentAtMap.set(h.slug, ts);
    if (s === 2 && !step2SentAtMap.has(h.slug)) step2SentAtMap.set(h.slug, ts);
    if (s === 3 && !step3SentAtMap.has(h.slug)) step3SentAtMap.set(h.slug, ts);
  }

  const seenStep1Emails = new Set();
  const eligibleStep1 = [];
  const seenStep2Emails = new Set();
  const eligibleStep2 = [];
  const seenStep3Emails = new Set();
  const eligibleStep3 = [];
  const seenStep4Emails = new Set();
  const eligibleStep4 = [];

  const nowMs = Date.now();
  const minStep2DelayMs = OUTBOUND_POLICY.step2MinDelayDays * 86400000;
  const minStep3DelayMs = OUTBOUND_POLICY.step3MinDelayDays * 86400000;
  const minStep4DelayMs = OUTBOUND_POLICY.step4MinDelayDays * 86400000;

  for (const { slug, config } of all) {
    const migrated = migrateOldLeadConfig(config, persistMigration);
    let status = migrated.meta?.status || "NEW";
    if (status === "NEW" && sentStepMap.has(slug)) {
      const maxS = sentStepMap.get(slug);
      status =
        maxS >= 4
          ? "CONTACTED_STEP_4"
          : maxS === 3
          ? "CONTACTED_STEP_3"
          : maxS === 2
          ? "CONTACTED_STEP_2"
          : "CONTACTED_STEP_1";
    }
    if (
      status === "BLACKLISTED" ||
      status === "INVALID_TICKET_INBOX" ||
      status === "HOT_LEAD"
    ) {
      continue;
    }

    const email = String(migrated.meta?.targetEmail || "").trim().toLowerCase();
    if (!email || isHardBlockedEmail(email)) continue;

    const url = String(migrated.meta?.originalLandingUrl || "");
    if (!url || url.includes("paginegialle.it")) continue;

    const lastStep = sentStepMap.get(slug) || 0;
    const demoVisitsCount = demoVisitsCounts.get(slug) || 0;
    const searchKeyword = preflightKeywordMap.get(slug) || "";

    if (
      status === "NEW" &&
      lastStep === 0 &&
      !sentEmailStep1.has(email) &&
      !seenStep1Emails.has(email) &&
      (migrated.audit?.originalLcpSeconds || 0) >= OUTBOUND_POLICY.minLcpSeconds
    ) {
      seenStep1Emails.add(email);
      const prio = computeLeadConversionPriority(migrated, {
        demoVisitsCount,
        searchKeyword,
      });
      eligibleStep1.push({
        slug,
        config: migrated,
        priorityScore: prio.score,
        nicheTier: prio.tier,
      });
    }

    const step1Time = step1SentAtMap.get(slug) || 0;
    if (
      status === "CONTACTED_STEP_1" &&
      lastStep === 1 &&
      step1Time > 0 &&
      nowMs - step1Time >= minStep2DelayMs &&
      !sentEmailStep2.has(email) &&
      !seenStep2Emails.has(email)
    ) {
      seenStep2Emails.add(email);
      const waitDays = (nowMs - step1Time) / 86400000;
      const prio = computeLeadConversionPriority(migrated, {
        demoVisitsCount,
        waitDays,
        searchKeyword,
      });
      eligibleStep2.push({
        slug,
        config: migrated,
        step1Time,
        priorityScore: prio.score,
        nicheTier: prio.tier,
      });
    }

    const step2Time = step2SentAtMap.get(slug) || 0;
    if (
      status === "CONTACTED_STEP_2" &&
      lastStep === 2 &&
      step2Time > 0 &&
      nowMs - step2Time >= minStep3DelayMs &&
      !sentEmailStep3.has(email) &&
      !seenStep3Emails.has(email)
    ) {
      seenStep3Emails.add(email);
      const waitDays = (nowMs - step2Time) / 86400000;
      const prio = computeLeadConversionPriority(migrated, {
        demoVisitsCount,
        waitDays,
        searchKeyword,
      });
      eligibleStep3.push({
        slug,
        config: migrated,
        step2Time,
        priorityScore: prio.score,
        nicheTier: prio.tier,
        demoVisitsCount,
      });
    }

    const step3Time = step3SentAtMap.get(slug) || 0;
    if (
      status === "CONTACTED_STEP_3" &&
      lastStep === 3 &&
      step3Time > 0 &&
      nowMs - step3Time >= minStep4DelayMs &&
      !sentEmailStep4.has(email) &&
      !seenStep4Emails.has(email)
    ) {
      seenStep4Emails.add(email);
      const waitDays = (nowMs - step3Time) / 86400000;
      const prio = computeLeadConversionPriority(migrated, {
        demoVisitsCount,
        waitDays,
        searchKeyword,
      });
      eligibleStep4.push({
        slug,
        config: migrated,
        step3Time,
        priorityScore: prio.score,
        nicheTier: prio.tier,
        demoVisitsCount,
      });
    }
  }

  eligibleStep1.sort((a, b) => b.priorityScore - a.priorityScore);
  eligibleStep2.sort(
    (a, b) => b.priorityScore - a.priorityScore || a.step1Time - b.step1Time
  );
  eligibleStep3.sort(
    (a, b) => b.priorityScore - a.priorityScore || a.step2Time - b.step2Time
  );
  eligibleStep4.sort(
    (a, b) => b.priorityScore - a.priorityScore || a.step3Time - b.step3Time
  );

  return {
    totalLeadsScanned: all.length,
    sentEmailStep1,
    eligibleStep1,
    eligibleStep2,
    eligibleStep3,
    eligibleStep4,
  };
}

async function checkpointCrmSync(label, warnings) {
  try {
    await generateExcelCrm({ syncNotion: false });
    console.log(`  [CRM CHECKPOINT] Excel + Google Drive sincronizzati (${label}).`);
  } catch (syncErr) {
    const msg = `Sync Excel/Drive fallita (${label}): ${syncErr.message}`;
    warnings.push(msg);
    console.warn(`  [WARN] ${msg}`);
  }
}

async function runFollowUpPhase({
  stepNumber,
  label,
  candidates,
  alreadySentToday,
  dailyLimit,
  remainingAllowed,
  requireLiveDemo,
  user,
  deliverabilityJitter,
  circuitBreaker,
  warnings,
}) {
  const sent = [];
  let skippedMx = 0;
  let skippedDemo404 = 0;
  let errors = 0;

  if (candidates.length === 0 || remainingAllowed <= 0) {
    return { sent, skippedMx, skippedDemo404, errors };
  }

  console.log(
    `\n  [${label}] Invio fino a ${remainingAllowed} email (${candidates.length} candidati CMO pronti · max ${dailyLimit}/g)...`
  );

  for (const cand of candidates) {
    if (sent.length >= remainingAllowed) break;
    if (circuitBreaker.tripped) break;

    const email = cand.config.meta.targetEmail;
    const mxOk = await hasValidMxRecord(email);
    if (!mxOk) {
      skippedMx++;
      console.log(`    [SKIP] Step ${stepNumber} [${cand.slug}] (${email}): MX non valido.`);
      cand.config.meta.status = "INVALID_TICKET_INBOX";
      saveLeadConfig(cand.slug, cand.config);
      continue;
    }

    if (requireLiveDemo) {
      const demoCheck = await isLiveDemoReachable(cand.slug);
      if (!demoCheck.ok) {
        skippedDemo404++;
        console.log(
          `    [SKIP] Step ${stepNumber} [${cand.slug}]: demo https://www.techpyre.eu/demo/${cand.slug} non raggiungibile (${demoCheck.reason}).`
        );
        continue;
      }
    }

    try {
      const sendRes = await sendLeadOutreach({
        slug: cand.slug,
        stepNumber,
        user,
        bypassBusinessHoursCheck: true,
        bypassRateLimitCheck: true,
        applyJitter: true,
        ...deliverabilityJitter,
      });
      circuitBreaker.consecutiveErrors = 0;
      sent.push({
        slug: cand.slug,
        companyName: cand.config.meta.companyName,
        city: cand.config.meta.city,
        phone: cand.config.meta.phone,
        email,
        nicheTier: cand.nicheTier,
        priorityScore: cand.priorityScore,
        messageId: sendRes.messageId,
      });
      console.log(
        `    [Step ${stepNumber} ${alreadySentToday + sent.length}/${dailyLimit}] [${cand.slug}] (${cand.nicheTier} · P:${cand.priorityScore}) -> ${cand.config.meta.companyName} (${email})`
      );
    } catch (err) {
      errors++;
      circuitBreaker.consecutiveErrors++;
      const errMsg = `Step ${stepNumber} [${cand.slug}] (${email}): ${err.message}`;
      warnings.push(errMsg);
      console.error(`    [ERR] ${errMsg}`);
      if (circuitBreaker.consecutiveErrors >= OUTBOUND_POLICY.maxConsecutiveSmtpErrors) {
        circuitBreaker.tripped = true;
        circuitBreaker.reason = `Circuit breaker SMTP attivato dopo ${circuitBreaker.consecutiveErrors} errori consecutivi (${err.message}).`;
        warnings.push(circuitBreaker.reason);
        console.error(`  [CIRCUIT BREAKER] ${circuitBreaker.reason}`);
        break;
      }
    }
  }

  if (sent.length > 0) {
    await checkpointCrmSync(`fine ${label}`, warnings);
  }

  return { sent, skippedMx, skippedDemo404, errors };
}

function writeDailyMarkdownReport({
  todayRomeKey,
  startedAtRome,
  finishedAtRome,
  durationMinutes,
  inboundSummary,
  sentStep1Report,
  sentStep2Report,
  sentStep3Report,
  sentStep4Report,
  step1Target,
  step2Available,
  step3Available,
  step4Available,
  keywordsAttemptedToday,
  excelSummary,
  warnings,
}) {
  const reportsDir = path.join(ROOT_DIR, "reports");
  fs.mkdirSync(reportsDir, { recursive: true });
  const reportPath = path.join(reportsDir, `report-outbound-${todayRomeKey}.md`);

  const totalSentToday =
    sentStep1Report.length +
    sentStep2Report.length +
    sentStep3Report.length +
    sentStep4Report.length;

  const lines = [
    `# Report Giornaliero Outbound - TechPyre Studio (${todayRomeKey})`,
    ``,
    `- **Finestra esecuzione:** \`${startedAtRome}\` -> \`${finishedAtRome}\` (Europe/Rome · ~${durationMinutes} min)`,
    `- **Script:** \`scripts/daily-outbound-automation.mjs\``,
    `- **Policy attiva:** Step 1 \`${OUTBOUND_POLICY.step1DailyLimit}/g\` · Step 2 \`${OUTBOUND_POLICY.step2DailyLimit}/g\` (delay \`>= ${OUTBOUND_POLICY.step2MinDelayDays}g\`) · Step 3 \`${OUTBOUND_POLICY.step3DailyLimit}/g\` · Step 4 \`${OUTBOUND_POLICY.step4DailyLimit}/g\` · Jitter \`${OUTBOUND_POLICY.jitterMinMs / 1000}-${OUTBOUND_POLICY.jitterMaxMs / 1000}s\``,
    `- **Google Drive CRM:** ${excelSummary?.googleDriveUrl || "n/d"} (\`synced: ${Boolean(excelSummary?.googleDriveSynced)}\`)`,
    `- **Notion CRM:** \`synced: ${Boolean(excelSummary?.notionSynced)}\`${excelSummary?.notionSummary?.reason ? ` (${excelSummary.notionSummary.reason})` : ""}`,
    `- **GitHub & Deploy:** commit selettivo automatico su \`origin/main\` (solo \`src/data/\`, \`public/leads/\`, \`TechPyre_Outbound_CRM.xlsx\`, \`reports/\`) + deploy Vercel Production`,
    ``,
    `---`,
    ``,
    `## 1. Triage Inbox Pre-Run (Fase 0 IMAP Read-Only)`,
    ``,
  ];

  if (!inboundSummary?.executed) {
    lines.push(`- Stato: saltato (${inboundSummary?.skippedReason || "disabilitato"}).`);
  } else {
    lines.push(
      `- Messaggi ispezionati: **${inboundSummary.scannedMessages}** (nuovi elaborati: **${inboundSummary.newMessagesProcessed}**)`,
      `- **Nuovi HOT_LEAD rilevati:** **${inboundSummary.hotLeadsDetected.length}**`,
      `- **Opportunità White-Label Agenzie:** **${inboundSummary.agencyOpportunities.length}**`,
      `- **Disiscrizioni -> BLACKLISTED:** ${inboundSummary.unsubscribesProcessed.length}`,
      `- **Bounce permanenti -> INVALID:** ${inboundSummary.bouncesProcessed.length}`,
      `- **Ticket bot -> INVALID:** ${inboundSummary.ticketBotsProcessed.length}`
    );

    const priorityAlerts = [
      ...inboundSummary.hotLeadsDetected,
      ...inboundSummary.agencyOpportunities,
    ];
    if (priorityAlerts.length > 0) {
      lines.push(
        ``,
        `### Azioni Immediate Richieste (Hot Lead / Agenzie)`,
        `| Azione | Azienda (Slug) | Mittente | Oggetto |`,
        `|---|---|---|---|`
      );
      for (const ev of priorityAlerts) {
        lines.push(
          `| **${ev.action}** | ${ev.companyName || "-"} (\`${ev.slug || "-"}\`) | \`${ev.fromEmail}\` | ${ev.subject.replace(/\|/g, "/")} |`
        );
      }
    }
  }

  lines.push(
    ``,
    `---`,
    ``,
    `## 2. Bilancio Invii & Stato Database CRM`,
    ``,
    `| Fase | Inviati Oggi | Target / Disponibili | Mix Nicchie (Tier) |`,
    `|---|---:|---|---|`,
    `| **Step 1** (Scouting + First Touch) | **${sentStep1Report.length}** | target ${step1Target} (${keywordsAttemptedToday} keyword) | \`${JSON.stringify(summarizeTiers(sentStep1Report))}\` |`,
    `| **Step 2** (Follow-Up In-Thread + Demo) | **${sentStep2Report.length}** | max ${OUTBOUND_POLICY.step2DailyLimit} (su ${step2Available} pronti) | \`${JSON.stringify(summarizeTiers(sentStep2Report))}\` |`,
    `| **Step 3** (Value Drop + WhatsApp) | **${sentStep3Report.length}** | max ${OUTBOUND_POLICY.step3DailyLimit} (su ${step3Available} pronti) | \`${JSON.stringify(summarizeTiers(sentStep3Report))}\` |`,
    `| **Step 4** (Breakup) | **${sentStep4Report.length}** | max ${OUTBOUND_POLICY.step4DailyLimit} (su ${step4Available} pronti) | \`${JSON.stringify(summarizeTiers(sentStep4Report))}\` |`,
    `| **Totale invii oggi** | **${totalSentToday}** | max ${OUTBOUND_POLICY.step1DailyLimit + OUTBOUND_POLICY.step2DailyLimit + OUTBOUND_POLICY.step3DailyLimit + OUTBOUND_POLICY.step4DailyLimit}/g | - |`,
    ``,
    `- **Database CRM a fine giornata:** Totale \`${excelSummary?.totalLeads ?? "-"}\` · **Hot Lead \`${excelSummary?.hotLeads ?? "-"}\`** · Step 1 \`${excelSummary?.step1Count ?? "-"}\` · Step 2 \`${excelSummary?.step2Count ?? "-"}\` · Step 3 \`${excelSummary?.step3Count ?? "-"}\` · Step 4 \`${excelSummary?.step4Count ?? "-"}\` · New \`${excelSummary?.newCount ?? "-"}\` · Invii storici \`${excelSummary?.totalHistoryEntries ?? "-"}\``
  );

  if (sentStep1Report.length > 0) {
    lines.push(
      ``,
      `## 3. Step 1 Inviati Oggi (${sentStep1Report.length})`,
      `| # | Slug | Azienda | Città | Email | LCP | Tier / Score |`,
      `|---|---|---|---|---|---|---|`
    );
    sentStep1Report.forEach((r, idx) => {
      lines.push(
        `| ${idx + 1} | \`${r.slug}\` | ${String(r.companyName).replace(/\|/g, "/")} | ${r.city || "-"} | \`${r.email}\` | ${r.lcp}s | ${r.nicheTier} (P:${r.priorityScore}) |`
      );
    });
  }

  if (sentStep2Report.length > 0) {
    lines.push(
      ``,
      `## 4. Step 2 Inviati Oggi (${sentStep2Report.length})`,
      `| # | Slug | Azienda | Email | Tier / Score |`,
      `|---|---|---|---|---|`
    );
    sentStep2Report.forEach((r, idx) => {
      lines.push(
        `| ${idx + 1} | \`${r.slug}\` | ${String(r.companyName).replace(/\|/g, "/")} | \`${r.email}\` | ${r.nicheTier} (P:${r.priorityScore}) |`
      );
    });
  }

  if (sentStep3Report.length > 0) {
    lines.push(
      ``,
      `## 5. Step 3 Inviati Oggi (${sentStep3Report.length})`,
      sentStep3Report.map((r) => `\`${r.slug}\``).join(", ")
    );
  }

  if (sentStep4Report.length > 0) {
    lines.push(
      ``,
      `## 6. Step 4 Breakup Inviati Oggi (${sentStep4Report.length})`,
      sentStep4Report.map((r) => `\`${r.slug}\``).join(", ")
    );
  }

  if (warnings.length > 0) {
    lines.push(``, `## 7. Avvisi & Anomalie Rilevate (${warnings.length})`);
    for (const w of warnings) {
      lines.push(`- ${w}`);
    }
  } else {
    lines.push(``, `## 7. Avvisi & Anomalie Rilevate`, `- Nessuna anomalia rilevata durante l'esecuzione.`);
  }

  fs.writeFileSync(reportPath, lines.join("\n") + "\n", "utf-8");
  return reportPath;
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const dryRun = args.has("--dry-run");
  const forceRun = args.has("--force");
  const skipInbox = args.has("--skip-inbox");
  const skipGit = args.has("--skip-git");
  const skipDeploy = args.has("--skip-deploy");

  const startedAtMs = Date.now();
  const startedAtRome = new Date(startedAtMs).toLocaleString("it-IT", {
    timeZone: "Europe/Rome",
  });
  const todayRomeKey = new Date(startedAtMs).toLocaleDateString("sv-SE", {
    timeZone: "Europe/Rome",
  });

  if (!dryRun) {
    acquireProcessLock();
  }

  const onSignal = () => {
    releaseProcessLock();
    process.exit(130);
  };
  process.once("SIGINT", onSignal);
  process.once("SIGTERM", onSignal);

  const warnings = [];
  const circuitBreaker = {
    consecutiveErrors: 0,
    tripped: false,
    reason: "",
  };

  try {
    console.log("================================================================================");
    console.log(
      `TECHPYRE STUDIO · AUTOMAZIONE GIORNALIERA B2B OUTBOUND${dryRun ? " [DRY-RUN]" : ""}`
    );
    console.log(`Avvio: ${startedAtRome} (Europe/Rome) · Data chiave: ${todayRomeKey}`);
    console.log(
      `Policy: S1=${OUTBOUND_POLICY.step1DailyLimit}/g · S2=${OUTBOUND_POLICY.step2DailyLimit}/g (>=${OUTBOUND_POLICY.step2MinDelayDays}g, soglia ${OUTBOUND_POLICY.step2Threshold}) · S3=${OUTBOUND_POLICY.step3DailyLimit}/g · S4=${OUTBOUND_POLICY.step4DailyLimit}/g · Jitter=${OUTBOUND_POLICY.jitterMinMs / 1000}-${OUTBOUND_POLICY.jitterMaxMs / 1000}s`
    );
    console.log("================================================================================\n");

    // Guard fascia oraria lavorativa (Direttiva 7: Lun-Ven 08:30-17:30 Europe/Rome)
    const hoursCheck = checkRomeBusinessHours();
    if (!hoursCheck.allowed && !forceRun && !dryRun) {
      console.log(`[GUARD] ${hoursCheck.reason}`);
      console.log("Usa --force per forzare l'esecuzione fuori fascia o --dry-run per simulare.");
      return;
    }

    const user = {
      username: process.env.TECHPYRE_OPERATOR_USERNAME || "admin",
      displayName:
        process.env.TECHPYRE_SENDER_NAME ||
        process.env.TECHPYRE_SIGNATURE_NAME ||
        "TechPyre Studio",
      role: "admin",
      title:
        process.env.TECHPYRE_SENDER_ROLE ||
        "Direzione Tecnica - TechPyre Studio",
    };

    // -------------------------------------------------------------------------
    // FASE 0/6 · TRIAGE IMAP READ-ONLY (Bounce, Unsubscribe, Ticket Bot, Hot Lead)
    // -------------------------------------------------------------------------
    let inboundSummary = {
      executed: false,
      dryRun,
      scannedMessages: 0,
      newMessagesProcessed: 0,
      hotLeadsDetected: [],
      agencyOpportunities: [],
      unsubscribesProcessed: [],
      bouncesProcessed: [],
      ticketBotsProcessed: [],
      skippedReason: skipInbox ? "Saltato da flag --skip-inbox" : undefined,
    };

    if (!skipInbox) {
      console.log("FASE 0/6 · Triage IMAP Read-Only (Aruba INBOX -> bounce, disiscrizioni, hot lead)...");
      inboundSummary = await syncInboundMailbox({ rootDir: ROOT_DIR, dryRun });
      if (inboundSummary.executed) {
        console.log(
          `  [INBOX] Scansionati: ${inboundSummary.scannedMessages} · Nuovi: ${inboundSummary.newMessagesProcessed} · Hot Lead: ${inboundSummary.hotLeadsDetected.length} · Agenzie: ${inboundSummary.agencyOpportunities.length} · Unsub: ${inboundSummary.unsubscribesProcessed.length} · Bounce: ${inboundSummary.bouncesProcessed.length} · Ticket: ${inboundSummary.ticketBotsProcessed.length}`
        );
        for (const ev of [
          ...inboundSummary.hotLeadsDetected,
          ...inboundSummary.agencyOpportunities,
        ]) {
          console.log(
            `  [ALERT ${ev.action}] ${ev.companyName} [${ev.slug}] da ${ev.fromEmail} — "${ev.subject}"`
          );
        }
      } else {
        const msg = `Triage IMAP saltato: ${inboundSummary.skippedReason || "non disponibile"}`;
        warnings.push(msg);
        console.warn(`  [WARN] ${msg}`);
      }
    } else {
      console.log("FASE 0/6 · Triage IMAP saltato (--skip-inbox).");
    }

    // -------------------------------------------------------------------------
    // FASE 1/6 · SINGLE-PASS DB AUDIT & CMO PRIORITY QUEUES
    // -------------------------------------------------------------------------
    console.log("\nFASE 1/6 · Audit single-pass DB lead & calcolo priorità CMO...");
    const demoVisitsCounts = loadHumanDemoVisitsCounts();
    const preflightKeywordMap = loadPreflightKeywordMap();

    const historyBefore = getOutreachHistory();
    let step1AlreadySentToday = 0;
    let step2AlreadySentToday = 0;
    let step3AlreadySentToday = 0;
    let step4AlreadySentToday = 0;
    for (const h of historyBefore) {
      if (!h.sentAt) continue;
      let dKey = h.sentAt.slice(0, 10);
      try {
        dKey = new Date(h.sentAt).toLocaleDateString("sv-SE", {
          timeZone: "Europe/Rome",
        });
      } catch {}
      if (dKey !== todayRomeKey) continue;
      const s = resolveSequenceStepForQuota(h);
      if (s === 1) step1AlreadySentToday++;
      if (s === 2) step2AlreadySentToday++;
      if (s === 3) step3AlreadySentToday++;
      if (s === 4) step4AlreadySentToday++;
    }

    const remainingStep1Needed = Math.max(
      0,
      OUTBOUND_POLICY.step1DailyLimit - step1AlreadySentToday
    );
    const remainingStep2Allowed = Math.max(
      0,
      OUTBOUND_POLICY.step2DailyLimit - step2AlreadySentToday
    );
    const remainingStep3Allowed = Math.max(
      0,
      OUTBOUND_POLICY.step3DailyLimit - step3AlreadySentToday
    );
    const remainingStep4Allowed = Math.max(
      0,
      OUTBOUND_POLICY.step4DailyLimit - step4AlreadySentToday
    );

    const queues = buildEligibilityQueues({
      demoVisitsCounts,
      preflightKeywordMap,
      persistMigration: !dryRun,
    });

    console.log(
      `  [QUOTA OGGI ${todayRomeKey}] S1: ${step1AlreadySentToday}/${OUTBOUND_POLICY.step1DailyLimit} · S2: ${step2AlreadySentToday}/${OUTBOUND_POLICY.step2DailyLimit} · S3: ${step3AlreadySentToday}/${OUTBOUND_POLICY.step3DailyLimit} · S4: ${step4AlreadySentToday}/${OUTBOUND_POLICY.step4DailyLimit}`
    );
    console.log(
      `  [CODE PRONTE su ${queues.totalLeadsScanned} lead] S1 (NEW): ${queues.eligibleStep1.length} · S2 (>=${OUTBOUND_POLICY.step2MinDelayDays}g): ${queues.eligibleStep2.length} · S3 (>=${OUTBOUND_POLICY.step3MinDelayDays}g): ${queues.eligibleStep3.length} · S4 (>=${OUTBOUND_POLICY.step4MinDelayDays}g): ${queues.eligibleStep4.length}`
    );

    const keywordState = loadScoutKeywordState();
    const prioritizedKeywords = buildPrioritizedKeywordQueue({
      state: keywordState,
      cooldownDays: OUTBOUND_POLICY.keywordCooldownDays,
    });

    if (dryRun) {
      console.log("\n=== DRY-RUN SUMMARY (ZERO INVII, ZERO MODIFICHE SU DISCO) ===");
      console.log(
        JSON.stringify(
          {
            businessHoursAllowedNow: hoursCheck.allowed,
            inboundSummary,
            quotasRemainingToday: {
              step1: remainingStep1Needed,
              step2: remainingStep2Allowed,
              step3: remainingStep3Allowed,
              step4: remainingStep4Allowed,
            },
            queuesCounts: {
              step1New: queues.eligibleStep1.length,
              step2Ready: queues.eligibleStep2.length,
              step3Ready: queues.eligibleStep3.length,
              step4Ready: queues.eligibleStep4.length,
            },
            top5Step2Candidates: queues.eligibleStep2.slice(0, 5).map((c) => ({
              slug: c.slug,
              company: c.config.meta.companyName,
              email: c.config.meta.targetEmail,
              tier: c.nicheTier,
              score: c.priorityScore,
              runsAds: Boolean(c.config.audit?.runsAds),
            })),
            top5Step3Candidates: queues.eligibleStep3.slice(0, 5).map((c) => ({
              slug: c.slug,
              company: c.config.meta.companyName,
              email: c.config.meta.targetEmail,
              tier: c.nicheTier,
              score: c.priorityScore,
              demoVisits: c.demoVisitsCount,
            })),
            next10ScoutKeywords: prioritizedKeywords.slice(0, 10).map((k) => `${k.tier}: ${k.keyword}`),
            totalActiveKeywordPool: prioritizedKeywords.length,
          },
          null,
          2
        )
      );
      return;
    }

    const deliverabilityJitter = {
      jitterMinMs: OUTBOUND_POLICY.jitterMinMs,
      jitterMaxMs: OUTBOUND_POLICY.jitterMaxMs,
    };

    // -------------------------------------------------------------------------
    // FASE 2/6 · FOLLOW-UP SEQUENCES (Step 2 -> Step 3 -> Step 4)
    // -------------------------------------------------------------------------
    console.log("\nFASE 2/6 · Follow-Up Sequences (CMO Priority + MX cache + Checkpoint CRM)...");
    let sentStep2Report = [];
    let sentStep3Report = [];
    let sentStep4Report = [];

    const totalStep2PoolIncludingToday =
      queues.eligibleStep2.length + step2AlreadySentToday;
    if (
      totalStep2PoolIncludingToday >= OUTBOUND_POLICY.step2Threshold &&
      remainingStep2Allowed > 0
    ) {
      const s2Res = await runFollowUpPhase({
        stepNumber: 2,
        label: "STEP 2 · Demo 0.3s",
        candidates: queues.eligibleStep2,
        alreadySentToday: step2AlreadySentToday,
        dailyLimit: OUTBOUND_POLICY.step2DailyLimit,
        remainingAllowed: remainingStep2Allowed,
        requireLiveDemo: true,
        user,
        deliverabilityJitter,
        circuitBreaker,
        warnings,
      });
      sentStep2Report = s2Res.sent;
      if (sentStep2Report.length > 0 && !circuitBreaker.tripped) {
        await sleep(OUTBOUND_POLICY.phaseCooldownMs);
      }
    } else {
      console.log(
        `  [STEP 2] Sotto soglia o quota completata (${queues.eligibleStep2.length} disponibili, soglia ${OUTBOUND_POLICY.step2Threshold}).`
      );
    }

    if (!circuitBreaker.tripped && queues.eligibleStep3.length > 0 && remainingStep3Allowed > 0) {
      const s3Res = await runFollowUpPhase({
        stepNumber: 3,
        label: "STEP 3 · Value Drop WhatsApp",
        candidates: queues.eligibleStep3,
        alreadySentToday: step3AlreadySentToday,
        dailyLimit: OUTBOUND_POLICY.step3DailyLimit,
        remainingAllowed: remainingStep3Allowed,
        requireLiveDemo: false,
        user,
        deliverabilityJitter,
        circuitBreaker,
        warnings,
      });
      sentStep3Report = s3Res.sent;
      if (sentStep3Report.length > 0 && !circuitBreaker.tripped) {
        await sleep(OUTBOUND_POLICY.phaseCooldownMs);
      }
    }

    if (!circuitBreaker.tripped && queues.eligibleStep4.length > 0 && remainingStep4Allowed > 0) {
      const s4Res = await runFollowUpPhase({
        stepNumber: 4,
        label: "STEP 4 · Breakup",
        candidates: queues.eligibleStep4,
        alreadySentToday: step4AlreadySentToday,
        dailyLimit: OUTBOUND_POLICY.step4DailyLimit,
        remainingAllowed: remainingStep4Allowed,
        requireLiveDemo: false,
        user,
        deliverabilityJitter,
        circuitBreaker,
        warnings,
      });
      sentStep4Report = s4Res.sent;
      if (sentStep4Report.length > 0 && !circuitBreaker.tripped) {
        await sleep(OUTBOUND_POLICY.phaseCooldownMs);
      }
    }

    // -------------------------------------------------------------------------
    // FASE 3/6 · SCOUTING DINAMICO CMO & STEP 1 FIRST TOUCH (IN-MEMORY QUEUE)
    // -------------------------------------------------------------------------
    console.log(
      `\nFASE 3/6 · Scouting dinamico CMO (${prioritizedKeywords.length} keyword) & Step 1 (target residuo: ${remainingStep1Needed}/${OUTBOUND_POLICY.step1DailyLimit})...`
    );

    const sentStep1Report = [];
    const sentStep1EmailSet = new Set(queues.sentEmailStep1);
    const queuedStep1Slugs = new Set(queues.eligibleStep1.map((c) => c.slug));
    const step1Queue = [...queues.eligibleStep1];

    let kwIdx = 0;
    let keywordsAttemptedToday = 0;
    const scoutingStartMs = Date.now();
    let unsyncedStep1Count = 0;

    const drainStep1Queue = async () => {
      step1Queue.sort((a, b) => b.priorityScore - a.priorityScore);
      while (
        step1Queue.length > 0 &&
        sentStep1Report.length < remainingStep1Needed &&
        !circuitBreaker.tripped
      ) {
        const cand = step1Queue.shift();
        if (!cand) break;
        const email = String(cand.config.meta.targetEmail || "").trim().toLowerCase();
        if (!email || isHardBlockedEmail(email) || sentStep1EmailSet.has(email)) {
          continue;
        }
        const mxOk = await hasValidMxRecord(email);
        if (!mxOk) {
          console.log(`  [SKIP] Step 1 [${cand.slug}] (${email}): MX non valido.`);
          cand.config.meta.status = "INVALID_TICKET_INBOX";
          saveLeadConfig(cand.slug, cand.config);
          continue;
        }
        try {
          const sendRes = await sendLeadOutreach({
            slug: cand.slug,
            stepNumber: 1,
            user,
            bypassBusinessHoursCheck: true,
            bypassRateLimitCheck: true,
            applyJitter: true,
            ...deliverabilityJitter,
          });
          circuitBreaker.consecutiveErrors = 0;
          sentStep1EmailSet.add(email);
          unsyncedStep1Count++;
          sentStep1Report.push({
            slug: cand.slug,
            companyName: cand.config.meta.companyName,
            city: cand.config.meta.city,
            email,
            lcp: cand.config.audit.originalLcpSeconds,
            nicheTier: cand.nicheTier,
            priorityScore: cand.priorityScore,
            messageId: sendRes.messageId,
          });
          console.log(
            `  [Step 1 ${step1AlreadySentToday + sentStep1Report.length}/${OUTBOUND_POLICY.step1DailyLimit}] [${cand.slug}] (${cand.nicheTier} · P:${cand.priorityScore}) -> ${cand.config.meta.companyName} (${email})`
          );
          if (unsyncedStep1Count >= OUTBOUND_POLICY.step1CrmCheckpointInterval) {
            unsyncedStep1Count = 0;
            await checkpointCrmSync(`Step 1 parziale (${sentStep1Report.length})`, warnings);
          }
        } catch (err) {
          circuitBreaker.consecutiveErrors++;
          const errMsg = `Step 1 [${cand.slug}] (${email}): ${err.message}`;
          warnings.push(errMsg);
          console.error(`  [ERR] ${errMsg}`);
          if (circuitBreaker.consecutiveErrors >= OUTBOUND_POLICY.maxConsecutiveSmtpErrors) {
            circuitBreaker.tripped = true;
            circuitBreaker.reason = `Circuit breaker SMTP attivato dopo ${circuitBreaker.consecutiveErrors} errori consecutivi (${err.message}).`;
            warnings.push(circuitBreaker.reason);
            console.error(`  [CIRCUIT BREAKER] ${circuitBreaker.reason}`);
            break;
          }
        }
      }
    };

    // Prima svuota eventuali lead NEW già presenti su disco
    await drainStep1Queue();

    while (
      !circuitBreaker.tripped &&
      sentStep1Report.length < remainingStep1Needed &&
      kwIdx < prioritizedKeywords.length &&
      keywordsAttemptedToday < OUTBOUND_POLICY.maxKeywordsPerRun &&
      Date.now() - scoutingStartMs < OUTBOUND_POLICY.maxScoutingDurationMs
    ) {
      const kwEntry = prioritizedKeywords[kwIdx++];
      const kw = kwEntry.keyword;
      keywordsAttemptedToday++;
      const stillNeeded = remainingStep1Needed - sentStep1Report.length;
      const batchScoutCount = Math.min(8, Math.max(3, stillNeeded));
      console.log(
        `  [SCOUT ${keywordsAttemptedToday}/${OUTBOUND_POLICY.maxKeywordsPerRun} · ${kwEntry.tier}] "${kw}" (residui: ${stillNeeded})`
      );
      try {
        const res = await runAutonomousScout(kw, batchScoutCount, {
          preferAdLibrary: false,
          minLcpSeconds: OUTBOUND_POLICY.minLcpSeconds,
        });
        const discovered = res.discovered || [];
        recordKeywordOutcome(keywordState, kw, discovered.length);
        saveScoutKeywordState(keywordState);

        for (const d of discovered) {
          preflightKeywordMap.set(d.slug, kw);
          console.log(
            `    [NEW] [${d.slug}] ${d.companyName} (${d.city}) - LCP ${d.lcp}s - ${d.targetEmail}`
          );
          if (queuedStep1Slugs.has(d.slug)) continue;
          const loaded = loadLeadConfig(d.slug);
          if (!loaded) continue;
          const prio = computeLeadConversionPriority(loaded, {
            searchKeyword: kw,
            isNewlyScouted: true,
          });
          queuedStep1Slugs.add(d.slug);
          step1Queue.push({
            slug: d.slug,
            config: loaded,
            priorityScore: prio.score,
            nicheTier: prio.tier,
          });
        }
        await drainStep1Queue();
      } catch (err) {
        recordKeywordOutcome(keywordState, kw, 0);
        saveScoutKeywordState(keywordState);
        const msg = `Scouting su "${kw}": ${err.message}`;
        warnings.push(msg);
        console.warn(`    [WARN] ${msg}`);
      }
    }

    // -------------------------------------------------------------------------
    // FASE 4/6 · SYNC CRM FINALE (EXCEL + GOOGLE DRIVE + NOTION)
    // -------------------------------------------------------------------------
    console.log("\nFASE 4/6 · Aggiornamento finale Excel CRM, Google Drive e Notion...");
    const excelSummary = await generateExcelCrm({ syncNotion: true });
    console.log("  [CRM] Aggiornato:", JSON.stringify({
      totalLeads: excelSummary.totalLeads,
      hotLeads: excelSummary.hotLeads,
      googleDriveSynced: excelSummary.googleDriveSynced,
      notionSynced: excelSummary.notionSynced,
    }));

    // -------------------------------------------------------------------------
    // FASE 5/6 · REPORT MARKDOWN GIORNALIERO + FASE 6/6 · GIT SELETTIVO & DEPLOY
    // -------------------------------------------------------------------------
    const finishedAtMs = Date.now();
    const finishedAtRome = new Date(finishedAtMs).toLocaleString("it-IT", {
      timeZone: "Europe/Rome",
    });
    const durationMinutes = Math.max(1, Math.round((finishedAtMs - startedAtMs) / 60000));

    let gitCommitHash = "";
    let gitPushed = false;
    let vercelCliDeployed = false;

    // Scrive report prima del commit così viene archiviato su GitHub con la run
    console.log("\nFASE 5/6 · Generazione report Markdown giornaliero...");
    const reportPath = writeDailyMarkdownReport({
      todayRomeKey,
      startedAtRome,
      finishedAtRome,
      durationMinutes,
      inboundSummary,
      sentStep1Report,
      sentStep2Report,
      sentStep3Report,
      sentStep4Report,
      step1Target: OUTBOUND_POLICY.step1DailyLimit,
      step2Available: queues.eligibleStep2.length,
      step3Available: queues.eligibleStep3.length,
      step4Available: queues.eligibleStep4.length,
      keywordsAttemptedToday,
      excelSummary,
      warnings,
    });
    console.log(`  [REPORT] Salvato in ${reportPath}`);

    if (!skipGit) {
      console.log("\nFASE 6/6 · Commit selettivo (solo dati/asset/report outbound) e push GitHub...");
      try {
        const stageablePaths = OUTBOUND_GIT_PATHS.filter((p) => {
          if (!fs.existsSync(path.join(ROOT_DIR, p))) return false;
          const ignoredCheck = spawnSync("git", ["check-ignore", "-q", "--", p], {
            cwd: ROOT_DIR,
          });
          return ignoredCheck.status !== 0;
        });
        if (stageablePaths.length > 0) {
          spawnSync("git", ["add", "--", ...stageablePaths], {
            stdio: "inherit",
            cwd: ROOT_DIR,
          });
        }
        const diffCheck = spawnSync("git", ["diff", "--cached", "--quiet"], {
          cwd: ROOT_DIR,
        });
        if (diffCheck.status !== 0) {
          const commitMsg = `chore(outbound): daily outbound sync - ${new Date().toLocaleDateString("it-IT", { timeZone: "Europe/Rome" })} - S1: ${sentStep1Report.length}, S2: ${sentStep2Report.length}, S3: ${sentStep3Report.length}, S4: ${sentStep4Report.length}`;
          const commitRes = spawnSync(
            "git",
            [
              "-c",
              "user.name=TechPyre Outbound Bot",
              "-c",
              "user.email=riccardo.granza@techpyre.eu",
              "commit",
              "-m",
              commitMsg,
            ],
            { stdio: "inherit", cwd: ROOT_DIR }
          );
          if (commitRes.status === 0) {
            const hashRes = spawnSync("git", ["rev-parse", "--short", "HEAD"], {
              encoding: "utf-8",
              cwd: ROOT_DIR,
            });
            gitCommitHash = (hashRes.stdout || "").trim();
            console.log(`  [GIT] Commit ${gitCommitHash} eseguito con successo.`);
            const pushRes = spawnSync("git", ["push", "origin", "main"], {
              stdio: "inherit",
              cwd: ROOT_DIR,
            });
            if (pushRes.status === 0) {
              gitPushed = true;
              console.log("  [GIT] Push su GitHub origin/main completato.");
            } else {
              const msg = `git push origin main fallito (exit ${pushRes.status})`;
              warnings.push(msg);
              console.warn(`  [WARN] ${msg}`);
            }
          } else {
            const msg = `git commit fallito (exit ${commitRes.status})`;
            warnings.push(msg);
            console.warn(`  [WARN] ${msg}`);
          }
        } else {
          console.log("  [GIT] Nessuna modifica outbound da committare.");
        }
      } catch (gitErr) {
        const msg = `Errore sincronizzazione Git: ${gitErr.message}`;
        warnings.push(msg);
        console.warn(`  [WARN] ${msg}`);
      }
    } else {
      console.log("\nFASE 6/6 · Commit/push GitHub saltato (--skip-git).");
    }

    if (!skipDeploy) {
      try {
        console.log("\n[DEPLOY] Verifica deploy Vercel Production...");
        const deployEnv = {
          ...process.env,
          CI: "1",
          NO_UPDATE_NOTIFIER: "1",
          NODE_OPTIONS: ensureBundledCaNodeOptions(process.env.NODE_OPTIONS),
        };
        const verCheck = spawnSync("vercel", ["--version"], {
          encoding: "utf-8",
          stdio: ["ignore", "pipe", "pipe"],
          cwd: ROOT_DIR,
          env: deployEnv,
          timeout: 8000,
        });
        const localMajor = Number(
          String(verCheck.stdout || "").match(/(\d+)\.\d+\.\d+/)?.[1] || 0
        );
        const useNpxLatest = verCheck.status !== 0 || localMajor < 60;
        const deployCmd = useNpxLatest ? "npx" : "vercel";
        const deployArgs = useNpxLatest
          ? ["--yes", "vercel@latest", "--prod", "--yes", "--non-interactive"]
          : ["--prod", "--yes", "--non-interactive"];
        if (useNpxLatest) {
          console.log(
            `  [DEPLOY] Vercel CLI locale v${localMajor || "?"} obsoleta per Node ${process.version}: uso \`npx --yes vercel@latest\`.`
          );
        }
        const deployRes = spawnSync(deployCmd, deployArgs, {
          stdio: ["ignore", "inherit", "inherit"],
          cwd: ROOT_DIR,
          env: deployEnv,
          timeout: 300_000,
        });
        if (deployRes.status === 0) {
          vercelCliDeployed = true;
          console.log("  [DEPLOY] Vercel Production aggiornato via CLI.");
        } else {
          const reason = deployRes.error
            ? deployRes.error.message
            : `exit ${deployRes.status ?? "null"}`;
          console.warn(
            `  [WARN] Vercel CLI fallito o non autenticato (${reason}). Le nuove demo andranno live tramite auto-deploy GitHub -> Vercel.`
          );
        }
      } catch (deployErr) {
        console.warn("  [WARN] Vercel deploy:", deployErr.message);
      }
    }

    console.log("\nAUTOMAZIONE GIORNALIERA COMPLETATA");
    console.log(
      JSON.stringify(
        {
          todayRomeKey,
          durationMinutes,
          inboundSummary: {
            executed: inboundSummary.executed,
            hotLeads: inboundSummary.hotLeadsDetected.length,
            agencies: inboundSummary.agencyOpportunities.length,
            unsubscribes: inboundSummary.unsubscribesProcessed.length,
            bounces: inboundSummary.bouncesProcessed.length,
          },
          step1SentToday: sentStep1Report.length,
          step2SentToday: sentStep2Report.length,
          step3SentToday: sentStep3Report.length,
          step4SentToday: sentStep4Report.length,
          keywordsAttemptedToday,
          circuitBreakerTripped: circuitBreaker.tripped,
          reportPath,
          gitCommitHash,
          gitPushed,
          vercelCliDeployed,
          googleDriveSynced: excelSummary.googleDriveSynced,
          notionSynced: excelSummary.notionSynced,
          warningsCount: warnings.length,
        },
        null,
        2
      )
    );
  } finally {
    process.removeListener("SIGINT", onSignal);
    process.removeListener("SIGTERM", onSignal);
    if (!dryRun) {
      releaseProcessLock();
    }
  }
}

main().catch((err) => {
  releaseProcessLock();
  console.error("Errore fatale in daily-outbound-automation:", err);
  process.exit(1);
});
