import fs from "fs";
import path from "path";
import tls from "tls";
import type { InboundReplyClassification, LeadConfig } from "@/types/lead";
import { classifyInboundReply } from "./emailService";
import { listAllLeadConfigs, saveLeadConfig } from "./leadsStorage";
import { normalizeEmailCandidate } from "./scoutService";

export interface InboundTriageEvent {
  uid: number;
  date: string;
  fromEmail: string;
  fromName: string;
  subject: string;
  slug: string | null;
  companyName: string | null;
  action:
    | "BOUNCE_MARKED_INVALID"
    | "UNSUBSCRIBE_MARKED_BLACKLISTED"
    | "AGENCY_WHITELABEL_OPPORTUNITY"
    | "HOT_LEAD_DETECTED"
    | "TICKET_BOT_MARKED_INVALID"
    | "OUT_OF_OFFICE_IGNORED"
    | "UNMATCHED_OR_SYSTEM";
  classification?: InboundReplyClassification | "HARD_BOUNCE";
  reason: string;
}

export interface InboundSyncSummary {
  executed: boolean;
  dryRun: boolean;
  scannedMessages: number;
  newMessagesProcessed: number;
  hotLeadsDetected: InboundTriageEvent[];
  agencyOpportunities: InboundTriageEvent[];
  unsubscribesProcessed: InboundTriageEvent[];
  bouncesProcessed: InboundTriageEvent[];
  ticketBotsProcessed: InboundTriageEvent[];
  skippedReason?: string;
}

interface InboundSyncState {
  updatedAt: string;
  lastProcessedUid: number;
}

const SYSTEM_IGNORE_SENDERS = [
  "techpyre.eu",
  "vercel.com",
  "github.com",
  "notion.so",
  "makenotion.com",
  "google.com",
  "accounts.google.com",
  "anthropic.com",
  "claude.com",
  "stripe.com",
  "aruba.it",
  "fiverr.com",
  "upwork.com",
];

export function decodeMimeEncodedWord(input: string): string {
  if (!input) return "";
  return input
    .replace(/\r?\n[ \t]+/g, " ")
    .replace(/=\?([^?]+)\?([BbQq])\?([^?]*)\?=/g, (_full, _charset, encoding, payload) => {
      try {
        if (encoding.toUpperCase() === "B") {
          return Buffer.from(payload, "base64").toString("utf8");
        }
        const qDecoded = payload
          .replace(/_/g, " ")
          .replace(/=([0-9A-Fa-f]{2})/g, (_m: string, hex: string) =>
            String.fromCharCode(parseInt(hex, 16))
          );
        return Buffer.from(qDecoded, "latin1").toString("utf8");
      } catch {
        return payload;
      }
    })
    .trim();
}

export function extractSenderInfo(rawFrom: string): { email: string; name: string } {
  const decoded = decodeMimeEncodedWord(rawFrom || "");
  const angleMatch = decoded.match(/<([^<>\s]+@[^<>\s]+)>/);
  const plainMatch = decoded.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
  const email = normalizeEmailCandidate((angleMatch?.[1] || plainMatch?.[1] || "").trim());
  const name = decoded
    .replace(/<[^>]+>/g, "")
    .replace(/["']/g, "")
    .replace(email, "")
    .replace(/\s+/g, " ")
    .trim();
  return { email, name };
}

export function isHardBounceMessage(fromHeader: string, subject: string, bodySnippet: string): boolean {
  const fromLower = fromHeader.toLowerCase();
  const subjLower = subject.toLowerCase();
  const bodyLower = bodySnippet.toLowerCase();

  const isDaemonSender =
    /mailer-daemon|mail-daemon|postmaster@|delivery-status|bounce@|do-not-reply@sophosemail/i.test(
      fromLower
    );
  const hasBounceSubject =
    /recapito fallito|undelivered mail|undeliverable|delivery status notification|non recapitabile|returned mail|mail delivery|failure notice/i.test(
      subjLower
    );
  const hasPermanentSmtpCode =
    /\b55[0-4]\b|\b5\.[1-7]\.\d+\b|recipient address rejected|user unknown|no such user|mailbox full|over quota|spam detected|rilevato spam|failed permanently|non è stato possibile contattare il server|non è stata recapitata/i.test(
      bodyLower
    );

  return (isDaemonSender && (hasBounceSubject || hasPermanentSmtpCode)) || (hasBounceSubject && hasPermanentSmtpCode);
}

export function extractBounceRecipientEmail(bodySnippet: string): string | null {
  const patterns = [
    /Final-Recipient:\s*rfc822;\s*<?([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})>?/i,
    /Original-Recipient:\s*rfc822;\s*<?([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})>?/i,
    /Delivery to the following recipients? failed[^@]*?\*\s*([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i,
    /failed for[^:\n]*:\s*<?([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})>?/i,
    /non\s+(?:è|=E8)\s+riuscito[^@]*?([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/i,
    /^To:\s*(?:[^<\r\n]*<)?([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})>?/im,
  ];
  for (const re of patterns) {
    const m = bodySnippet.match(re);
    if (m?.[1]) {
      const cand = normalizeEmailCandidate(m[1]);
      if (cand && !cand.endsWith("@techpyre.eu")) {
        return cand;
      }
    }
  }
  return null;
}

export function decodeBodyPreview(rawBody: string): string {
  if (!rawBody) return "";
  let text = rawBody;
  // Decodifica eventuale blocco base64 puro (es. risposta Outlook/Exchange)
  const trimmed = text.trim();
  if (/^[A-Za-z0-9+/=\r\n]{40,}$/.test(trimmed) && !trimmed.includes(" ")) {
    try {
      const decoded = Buffer.from(trimmed.replace(/\s+/g, ""), "base64").toString("utf8");
      if (/[\wàèéìòù]{3,}/i.test(decoded)) {
        text = decoded;
      }
    } catch {
      // keep raw
    }
  }
  // Decodifica soft-wrap e sequenze UTF-8 quoted-printable (es. =C3=A8 -> è)
  if (/=[0-9A-Fa-f]{2}/.test(text)) {
    const rawLatin1 = text
      .replace(/=\r?\n/g, "")
      .replace(/=([0-9A-Fa-f]{2})/g, (_m, hex) =>
        String.fromCharCode(parseInt(hex, 16))
      );
    try {
      const utf8 = Buffer.from(rawLatin1, "latin1").toString("utf8");
      if (!utf8.includes("\uFFFD")) {
        text = utf8;
      } else {
        text = rawLatin1;
      }
    } catch {
      text = rawLatin1;
    }
  }
  return text;
}

function loadInboundSyncState(statePath: string): InboundSyncState {
  try {
    if (fs.existsSync(/*turbopackIgnore: true*/ statePath)) {
      const parsed = JSON.parse(
        fs.readFileSync(/*turbopackIgnore: true*/ statePath, "utf-8")
      ) as InboundSyncState;
      if (parsed && typeof parsed.lastProcessedUid === "number") {
        return parsed;
      }
    }
  } catch {
    // fallback
  }
  return { updatedAt: new Date(0).toISOString(), lastProcessedUid: 0 };
}

function saveInboundSyncState(statePath: string, state: InboundSyncState): void {
  try {
    state.updatedAt = new Date().toISOString();
    fs.mkdirSync(/*turbopackIgnore: true*/ path.dirname(statePath), { recursive: true });
    fs.writeFileSync(/*turbopackIgnore: true*/ statePath, JSON.stringify(state, null, 2) + "\n", "utf-8");
  } catch {
    // ignore
  }
}

export interface RawImapMessage {
  uid: number;
  from: string;
  subject: string;
  date: string;
  inReplyTo: string;
  body: string;
}

export function parseImapFetchResponse(rawAll: string): RawImapMessage[] {
  const blocks = ("\n" + rawAll).split(/\r?\n\* \d+ FETCH /).slice(1);
  const messages: RawImapMessage[] = [];
  for (const block of blocks) {
    const uidMatch = block.match(/UID (\d+)/i);
    const uid = uidMatch ? Number(uidMatch[1]) : 0;
    if (!uid) continue;
    const headerSplit = block.split(/BODY\[TEXT\]<\d+>\s*\{\d+\}\r?\n/i);
    const headerPart = headerSplit[0] || "";
    const bodyPart = (headerSplit[1] || "").replace(/\)\s*(?:\r?\nA4 OK[\s\S]*)?$/, "");
    const unfold = (h: string) => h.replace(/\r?\n[ \t]+/g, " ");
    const unfolded = unfold(headerPart);
    const from = decodeMimeEncodedWord(
      (unfolded.match(/^From:\s*(.+)$/im)?.[1] || "").trim()
    );
    const subject = decodeMimeEncodedWord(
      (unfolded.match(/^Subject:\s*(.+)$/im)?.[1] || "").trim()
    );
    const date = (unfolded.match(/^Date:\s*(.+)$/im)?.[1] || "").trim();
    const inReplyTo = (unfolded.match(/^In-Reply-To:\s*(.+)$/im)?.[1] || "").trim();
    messages.push({
      uid,
      from,
      subject,
      date,
      inReplyTo,
      body: decodeBodyPreview(bodyPart),
    });
  }
  return messages;
}

function fetchImapMessagesReadOnly(opts: {
  host: string;
  user: string;
  pass: string;
  sinceUid: number;
  maxMessages: number;
  timeoutMs: number;
}): Promise<{ highestUid: number; messages: RawImapMessage[] }> {
  return new Promise((resolve, reject) => {
    const socket = tls.connect(993, opts.host, { servername: opts.host });
    let buf = "";
    let stage: "GREET" | "LOGIN" | "EXAMINE" | "UIDSEARCH" | "FETCH" | "LOGOUT" = "GREET";
    let settled = false;
    let uidsToFetch: number[] = [];
    let highestUid = opts.sinceUid;
    const fetchChunks: string[] = [];

    const finish = (err: Error | null, res?: { highestUid: number; messages: RawImapMessage[] }) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try {
        if (!socket.destroyed) socket.destroy();
      } catch {}
      if (err) reject(err);
      else resolve(res || { highestUid, messages: [] });
    };

    const timer = setTimeout(() => finish(new Error("IMAP triage timeout")), opts.timeoutMs);
    socket.on("error", (err) => finish(err));

    socket.on("data", (chunk) => {
      const str = chunk.toString("utf8");
      buf += str;

      if (stage === "GREET" && /\* OK/i.test(buf)) {
        stage = "LOGIN";
        buf = "";
        socket.write(`A1 LOGIN ${JSON.stringify(opts.user)} ${JSON.stringify(opts.pass)}\r\n`);
        return;
      }

      if (stage === "LOGIN") {
        if (/A1 OK/i.test(buf)) {
          stage = "EXAMINE";
          buf = "";
          // EXAMINE è strettamente READ-ONLY (non modifica flag \Seen!)
          socket.write("A2 EXAMINE INBOX\r\n");
          return;
        }
        if (/A1 (NO|BAD)/i.test(buf)) {
          finish(new Error("IMAP login failed"));
          return;
        }
      }

      if (stage === "EXAMINE") {
        if (/A2 OK/i.test(buf)) {
          stage = "UIDSEARCH";
          buf = "";
          const searchRange = opts.sinceUid > 0 ? `UID ${opts.sinceUid + 1}:*` : "ALL";
          socket.write(`A3 UID SEARCH ${searchRange}\r\n`);
          return;
        }
        if (/A2 (NO|BAD)/i.test(buf)) {
          finish(new Error("IMAP EXAMINE INBOX failed"));
          return;
        }
      }

      if (stage === "UIDSEARCH" && /A3 (OK|NO|BAD)/i.test(buf)) {
        const searchLine = buf.match(/\* SEARCH([^\r\n]*)/i)?.[1] || "";
        const allUids = searchLine
          .trim()
          .split(/\s+/)
          .map((n) => Number(n))
          .filter((n) => Number.isFinite(n) && n > opts.sinceUid);

        if (allUids.length === 0) {
          stage = "LOGOUT";
          socket.write("A5 LOGOUT\r\n");
          socket.end();
          finish(null, { highestUid, messages: [] });
          return;
        }

        highestUid = allUids.reduce((max, u) => (u > max ? u : max), highestUid);
        uidsToFetch = allUids.slice(-opts.maxMessages);
        stage = "FETCH";
        buf = "";
        const setStr = uidsToFetch.join(",");
        socket.write(
          `A4 UID FETCH ${setStr} (UID BODY.PEEK[HEADER.FIELDS (FROM SUBJECT DATE IN-REPLY-TO)] BODY.PEEK[TEXT]<0.2400>)\r\n`
        );
        return;
      }

      if (stage === "FETCH") {
        fetchChunks.push(str);
        if (/(?:^|\r?\n)A4 (?:OK|NO|BAD)\b/i.test(buf)) {
          stage = "LOGOUT";
          socket.write("A5 LOGOUT\r\n");
          socket.end();
          const rawAll = fetchChunks.join("");
          const messages = parseImapFetchResponse(rawAll);
          finish(null, { highestUid, messages });
        }
      }
    });
  });
}

function findMatchingLead(
  leads: Array<{ slug: string; config: LeadConfig }>,
  opts: {
    targetEmail?: string | null;
    inReplyTo?: string;
    subject?: string;
    body?: string;
  }
): { slug: string; config: LeadConfig } | null {
  const email = opts.targetEmail ? normalizeEmailCandidate(opts.targetEmail) : "";
  if (email) {
    const exact = leads.find(
      (l) => normalizeEmailCandidate(l.config.meta?.targetEmail || "") === email
    );
    if (exact) return exact;
  }

  const replyId = (opts.inReplyTo || "").trim();
  if (replyId) {
    const byMsgId = leads.find((l) => {
      const last = (l.config.meta?.lastSentMessageId || "").trim();
      const threads = l.config.meta?.threadMessageIds || [];
      return last === replyId || threads.includes(replyId);
    });
    if (byMsgId) return byMsgId;
  }

  // Fallback per dominio mittente (es. agenzia o collega dallo stesso dominio aziendale)
  if (email && email.includes("@")) {
    const senderDom = email.split("@")[1];
    if (
      senderDom &&
      !/^(?:gmail|libero|virgilio|tiscali|inwind|alice|yahoo|hotmail|outlook|icloud)\./i.test(
        senderDom
      )
    ) {
      const byDom = leads.find((l) => {
        const leadEmailDom = (l.config.meta?.targetEmail || "").toLowerCase().split("@")[1];
        const leadUrl = (l.config.meta?.originalLandingUrl || "").toLowerCase();
        return leadEmailDom === senderDom || leadUrl.includes(senderDom);
      });
      if (byDom) return byDom;
    }
  }

  // Fallback per nome azienda citato nell'oggetto/testo solo per risposte o richieste rimozione cliente
  const subj = (opts.subject || "").trim();
  const looksLikeOutreachReplyOrRemoval =
    Boolean(replyId) ||
    /^(?:re|r|fw|fwd):/i.test(subj) ||
    /rimozione|cancellami|cancellazione|archivio|cliente|techpyre|tempi di|lentezza/i.test(
      `${subj} ${(opts.body || "").slice(0, 300)}`
    );
  const combinedHint = `${subj} ${(opts.body || "").slice(0, 400)}`.toLowerCase();
  const genericCompanyWords = new Set([
    "studio",
    "italia",
    "gruppo",
    "azienda",
    "impresa",
    "servizi",
    "sistemi",
    "offerta",
    "soluzioni",
  ]);
  if (looksLikeOutreachReplyOrRemoval && combinedHint.trim().length > 6) {
    const byCompany = leads.find((l) => {
      const cname = (l.config.meta?.companyName || "").trim().toLowerCase();
      return cname.length >= 6 && !genericCompanyWords.has(cname) && combinedHint.includes(cname);
    });
    if (byCompany) return byCompany;
  }

  return null;
}

/**
 * Fase 0 Read-Only IMAP Triage:
 * Ispeziona i nuovi messaggi in Aruba INBOX (senza marcare letti e senza inviare risposte automatiche)
 * per aggiornare immediatamente bounce permanenti, disiscrizioni, ticket bot e nuovi HOT_LEAD
 * prima che l'automazione spedisca i follow-up Step 2/3/4 del giorno.
 */
export async function syncInboundMailbox(options?: {
  rootDir?: string;
  dryRun?: boolean;
  maxMessages?: number;
  timeoutMs?: number;
}): Promise<InboundSyncSummary> {
  const rootDir = options?.rootDir || process.cwd();
  const dryRun = Boolean(options?.dryRun);
  const host = process.env.IMAP_HOST || "imaps.aruba.it";
  const user = process.env.OUTBOUND_SMTP_USER || process.env.SMTP_USER || "";
  const pass = process.env.OUTBOUND_SMTP_PASS || process.env.SMTP_PASS || "";

  const baseSummary: InboundSyncSummary = {
    executed: false,
    dryRun,
    scannedMessages: 0,
    newMessagesProcessed: 0,
    hotLeadsDetected: [],
    agencyOpportunities: [],
    unsubscribesProcessed: [],
    bouncesProcessed: [],
    ticketBotsProcessed: [],
  };

  if (!user || !pass) {
    return { ...baseSummary, skippedReason: "Credenziali IMAP/SMTP non configurate." };
  }

  const statePath = path.join(rootDir, "src", "data", "inbound-sync-state.json");
  const state = loadInboundSyncState(statePath);

  let fetched: { highestUid: number; messages: RawImapMessage[] };
  try {
    fetched = await fetchImapMessagesReadOnly({
      host,
      user,
      pass,
      sinceUid: state.lastProcessedUid,
      maxMessages: options?.maxMessages ?? 40,
      timeoutMs: options?.timeoutMs ?? 15000,
    });
  } catch (err) {
    return {
      ...baseSummary,
      skippedReason: `IMAP non raggiungibile (${err instanceof Error ? err.message : String(err)})`,
    };
  }

  baseSummary.executed = true;
  baseSummary.scannedMessages = fetched.messages.length;

  // Prima inizializzazione: se non esiste ancora stato salvato, registra il watermark UID corrente
  // senza ri-processare vecchi messaggi storici già gestiti manualmente (scansiona solo eventuali ultimi 5 per sicurezza).
  const isFirstBootstrap = state.lastProcessedUid === 0;
  const messagesToProcess = isFirstBootstrap
    ? fetched.messages.slice(-5)
    : fetched.messages;

  const allLeads = listAllLeadConfigs();

  for (const msg of messagesToProcess) {
    const sender = extractSenderInfo(msg.from);
    if (!sender.email) continue;

    // Ignora notifiche interne/piattaforme (non bounce)
    const isBounce = isHardBounceMessage(msg.from, msg.subject, msg.body);
    if (
      !isBounce &&
      SYSTEM_IGNORE_SENDERS.some(
        (dom) => sender.email.endsWith(`@${dom}`) || sender.email.endsWith(`.${dom}`)
      )
    ) {
      continue;
    }

    baseSummary.newMessagesProcessed++;

    if (isBounce) {
      const bouncedEmail = extractBounceRecipientEmail(msg.body);
      const matched = findMatchingLead(allLeads, {
        targetEmail: bouncedEmail,
        inReplyTo: msg.inReplyTo,
        subject: msg.subject,
      });
      if (matched) {
        const curStatus = matched.config.meta.status;
        if (curStatus !== "HOT_LEAD" && curStatus !== "BLACKLISTED" && curStatus !== "INVALID_TICKET_INBOX") {
          if (!dryRun) {
            matched.config.meta.status = "INVALID_TICKET_INBOX";
            matched.config.meta.notes = `Auto-triage IMAP bounce (${msg.date || "oggi"}) su ${bouncedEmail || matched.config.meta.targetEmail}.`;
            saveLeadConfig(matched.slug, matched.config);
          }
          baseSummary.bouncesProcessed.push({
            uid: msg.uid,
            date: msg.date,
            fromEmail: sender.email,
            fromName: sender.name,
            subject: msg.subject,
            slug: matched.slug,
            companyName: matched.config.meta.companyName,
            action: "BOUNCE_MARKED_INVALID",
            classification: "HARD_BOUNCE",
            reason: `Bounce permanente rilevato su ${bouncedEmail || matched.config.meta.targetEmail}`,
          });
        }
      }
      continue;
    }

    // Risposta di un prospect o agenzia
    const matched = findMatchingLead(allLeads, {
      targetEmail: sender.email,
      inReplyTo: msg.inReplyTo,
      subject: msg.subject,
      body: msg.body,
    });
    if (!matched) continue;

    // Evita di ritoccare lead già chiusi definitivamente come BLACKLISTED o già gestiti come HOT_LEAD
    if (matched.config.meta.status === "BLACKLISTED" || matched.config.meta.status === "HOT_LEAD") {
      continue;
    }

    // In dry-run non passiamo `lead` mutabile a classifyInboundReply per evitare saveLeadConfig su disco
    const targetLeadForClassify = dryRun
      ? undefined
      : matched.config;

    const result = classifyInboundReply(msg.body, msg.subject, targetLeadForClassify, {
      senderEmail: sender.email,
      senderName: sender.name || undefined,
    });

    const baseEv = {
      uid: msg.uid,
      date: msg.date,
      fromEmail: sender.email,
      fromName: sender.name,
      subject: msg.subject,
      slug: matched.slug,
      companyName: matched.config.meta.companyName,
      classification: result.classification,
      reason: result.operatorActionRequired,
    };

    if (result.classification === "AGENCY_WHITELABEL_OPPORTUNITY") {
      baseSummary.agencyOpportunities.push({
        ...baseEv,
        action: "AGENCY_WHITELABEL_OPPORTUNITY",
      });
    } else if (result.classification === "UNSUBSCRIBE_OR_NO") {
      baseSummary.unsubscribesProcessed.push({
        ...baseEv,
        action: "UNSUBSCRIBE_MARKED_BLACKLISTED",
      });
    } else if (result.classification === "AUTO_REPLY_OR_TICKET") {
      if (result.stopAutomatedSequence) {
        baseSummary.ticketBotsProcessed.push({
          ...baseEv,
          action: "TICKET_BOT_MARKED_INVALID",
        });
      }
    } else if (
      result.classification === "POSITIVE_REQUEST_LINK" ||
      result.classification === "SKEPTICAL_OR_OBJECTION"
    ) {
      baseSummary.hotLeadsDetected.push({
        ...baseEv,
        action: "HOT_LEAD_DETECTED",
      });
    }
  }

  if (!dryRun && fetched.highestUid > state.lastProcessedUid) {
    saveInboundSyncState(statePath, {
      updatedAt: new Date().toISOString(),
      lastProcessedUid: fetched.highestUid,
    });
  }

  return baseSummary;
}
