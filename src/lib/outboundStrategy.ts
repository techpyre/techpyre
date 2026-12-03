import fs from "fs";
import path from "path";
import type { LeadConfig } from "@/types/lead";

export type NicheTierId = "TIER_1A" | "TIER_1B" | "TIER_1C" | "TIER_1D" | "TIER_2" | "OTHER";

/**
 * Single Source of Truth dei parametri operativi della pipeline giornaliera.
 * Condivisa tra daily-outbound-automation.mjs, export-excel-crm.mjs e test di regressione.
 */
export const OUTBOUND_POLICY = {
  step1DailyLimit: 35,
  step2Threshold: 15,
  step2DailyLimit: 30,
  step3DailyLimit: 12,
  step4DailyLimit: 8,
  step2MinDelayDays: 3,
  step3MinDelayDays: 4,
  step4MinDelayDays: 5,
  jitterMinMs: 7500,
  jitterMaxMs: 16500,
  phaseCooldownMs: 15000,
  keywordCooldownDays: 21,
  maxKeywordsPerRun: 65,
  maxScoutingDurationMs: 30 * 60 * 1000,
  maxConsecutiveSmtpErrors: 3,
  step1CrmCheckpointInterval: 10,
  minLcpSeconds: 5.0,
} as const;

export function isInternalAuditUserAgent(userAgent?: string | null): boolean {
  const ua = String(userAgent || "").toLowerCase();
  return /techpyreaudit|headless|antigravity|lighthouse|pagespeed|gtmetrix|pingdom|uptimerobot|bot|crawler|spider|facebookexternalhit|whatsapp|telegram|slack|linkedinbot|outlook|proofpoint|mimecast|barracuda/i.test(
    ua
  );
}

/**
 * Risolve lo step della sequenza automatica (1..4) per il conteggio quote giornaliere.
 * Le risposte manuali (CONVERSION_REPLY_HOT_LEAD, AGENCY_WHITELABEL_PITCH, MORTIFIED_APOLOGY_CLOSE, ecc.)
 * restituiscono `null` così non consumano la quota Step 1..4 del giorno.
 */
export function resolveSequenceStepForQuota(entry: {
  stepNumber?: number;
  type?: string;
}): 1 | 2 | 3 | 4 | null {
  if (
    entry.stepNumber === 1 ||
    entry.stepNumber === 2 ||
    entry.stepNumber === 3 ||
    entry.stepNumber === 4
  ) {
    return entry.stepNumber;
  }
  const rawType = String(entry.type || "").trim().toUpperCase();
  if (!rawType) return null;
  if (rawType === "STEP_4" || rawType === "BREAKUP") return 4;
  if (rawType === "STEP_3" || rawType === "VALUE_DROP") return 3;
  if (
    rawType === "STEP_2" ||
    rawType === "FOLLOW_UP" ||
    rawType === "FOLLOW_UP_CREDENTIALS_AND_OFFER"
  ) {
    return 2;
  }
  if (rawType === "STEP_1" || rawType === "INITIAL" || rawType === "FIRST_TOUCH") {
    return 1;
  }
  return null;
}

export interface KeywordEntry {
  keyword: string;
  tier: Exclude<NicheTierId, "OTHER">;
  sector: string;
  province: string;
}

export interface KeywordRunState {
  lastRunAt: string;
  discoveredCount: number;
  emptyStreak: number;
}

export interface ScoutKeywordStateStore {
  updatedAt: string;
  keywords: Record<string, KeywordRunState>;
}

const LEGACY_CONSUMER_DOMAINS = new Set([
  "libero.it",
  "virgilio.it",
  "alice.it",
  "tin.it",
  "tiscali.it",
  "inwind.it",
]);

const FREE_MAIL_DOMAINS = new Set([
  ...LEGACY_CONSUMER_DOMAINS,
  "gmail.com",
  "hotmail.it",
  "hotmail.com",
  "outlook.it",
  "outlook.com",
  "yahoo.it",
  "yahoo.com",
  "icloud.com",
]);

/**
 * Matrice dinamica Settore × Provincia calibrata sui tassi empirici reali del DB TechPyre (1.034 lead):
 * - TIER_1A (~53% peso): Serramenti, Infissi, Pergole Bioclimatiche, Vetrate, Tende da Sole (2/2 Hot Lead reali, 2.40% reply, 1.20% hot rate)
 * - TIER_1B (~20% peso): Fotovoltaico Aziendale, Pompe di Calore & Climatizzazione (3.03% reply rate, 53% Ads)
 * - TIER_1C (~13% peso): Carrelli Elevatori, Scaffalature, Porte Rapide, Ascensori & Logistica (5.26% reply rate #1, 2.6% invalid, 13% nominali)
 * - TIER_1D (~7% peso): Impianti Depurazione Acque, Aspirazione, Aria & Antincendio (2.13% reply rate, 14% nominali)
 * - TIER_2 (~7% peso): Automazione Industriale, Quadri Elettrici, Packaging & Robotica (1.01% reply, 13% nominali, upsell Portali B2B)
 */
const TIER_DEFINITIONS: Record<
  Exclude<NicheTierId, "OTHER">,
  { sectors: readonly string[]; provinces: readonly string[] }
> = {
  TIER_1A: {
    sectors: [
      "serramenti pvc showroom",
      "infissi alluminio",
      "pergole bioclimatiche",
      "vetrate panoramiche",
      "tende da sole motorizzate",
      "serramenti legno alluminio",
      "porte blindate showroom",
      "portoni sezionali",
      "facciate continue alluminio",
      "persiane oscuranti alluminio",
    ],
    provinces: [
      "milano",
      "monza",
      "bergamo",
      "brescia",
      "varese",
      "como",
      "verona",
      "vicenza",
      "padova",
      "treviso",
      "venezia",
      "udine",
      "pordenone",
      "torino",
      "cuneo",
      "novara",
      "bologna",
      "modena",
      "parma",
      "reggio emilia",
      "ravenna",
      "rimini",
      "firenze",
      "prato",
      "pisa",
      "roma",
      "catania",
      "palermo",
      "ragusa",
      "bari",
    ],
  },
  TIER_1B: {
    sectors: [
      "impianti fotovoltaici aziendali",
      "fotovoltaico industriale",
      "pompe di calore installazione",
      "climatizzazione industriale",
      "installazione condizionatori",
      "efficientamento energetico aziende",
    ],
    provinces: [
      "milano",
      "brescia",
      "bergamo",
      "padova",
      "verona",
      "vicenza",
      "treviso",
      "bologna",
      "modena",
      "parma",
      "torino",
      "monza",
      "varese",
      "reggio emilia",
      "ravenna",
      "firenze",
      "roma",
      "catania",
      "palermo",
      "ragusa",
      "bari",
      "udine",
      "cuneo",
      "pisa",
    ],
  },
  TIER_1C: {
    sectors: [
      "noleggio carrelli elevatori",
      "scaffalature industriali",
      "porte rapide industriali",
      "ascensori montacarichi",
      "logistica integrata",
      "piattaforme aeree noleggio",
      "baie di carico industriali",
    ],
    provinces: [
      "milano",
      "brescia",
      "bergamo",
      "verona",
      "piacenza",
      "bologna",
      "padova",
      "treviso",
      "torino",
      "parma",
      "modena",
      "vicenza",
      "novara",
      "monza",
      "reggio emilia",
      "firenze",
      "roma",
      "catania",
    ],
  },
  TIER_1D: {
    sectors: [
      "impianti depurazione acque",
      "impianti aspirazione industriale",
      "trattamento aria industriale",
      "compressori industriali",
      "impianti antincendio industriali",
    ],
    provinces: [
      "milano",
      "brescia",
      "bergamo",
      "varese",
      "verona",
      "vicenza",
      "padova",
      "bologna",
      "modena",
      "parma",
      "torino",
      "treviso",
      "reggio emilia",
      "monza",
    ],
  },
  TIER_2: {
    sectors: [
      "automazione industriale",
      "quadri elettrici automazione",
      "macchine confezionatrici packaging",
      "robotica industriale",
    ],
    provinces: [
      "bologna",
      "modena",
      "parma",
      "bergamo",
      "brescia",
      "vicenza",
      "torino",
      "milano",
      "verona",
      "reggio emilia",
    ],
  },
};

// Ciclo pesato 15-slot: 8× 1A (53%), 3× 1B (20%), 2× 1C (13%), 1× 1D (7%), 1× 2 (7%)
const WEIGHTED_TIER_CYCLE: readonly Exclude<NicheTierId, "OTHER">[] = [
  "TIER_1A",
  "TIER_1A",
  "TIER_1B",
  "TIER_1A",
  "TIER_1C",
  "TIER_1A",
  "TIER_1B",
  "TIER_1A",
  "TIER_1D",
  "TIER_1A",
  "TIER_1C",
  "TIER_1A",
  "TIER_1B",
  "TIER_1A",
  "TIER_2",
];

function expandTierCombinations(tier: Exclude<NicheTierId, "OTHER">): KeywordEntry[] {
  const { sectors, provinces } = TIER_DEFINITIONS[tier];
  const entries: KeywordEntry[] = [];
  // Scorre prima le province e poi i settori (diagonale) per variare sempre territorio + verticale
  const maxS = sectors.length;
  const maxP = provinces.length;
  for (let p = 0; p < maxP; p++) {
    for (let s = 0; s < maxS; s++) {
      const sector = sectors[(s + p) % maxS];
      const province = provinces[p];
      entries.push({
        keyword: `${sector} ${province}`,
        tier,
        sector,
        province,
      });
    }
  }
  return entries;
}

export function buildAllTieredKeywords(): KeywordEntry[] {
  const buckets: Record<Exclude<NicheTierId, "OTHER">, KeywordEntry[]> = {
    TIER_1A: expandTierCombinations("TIER_1A"),
    TIER_1B: expandTierCombinations("TIER_1B"),
    TIER_1C: expandTierCombinations("TIER_1C"),
    TIER_1D: expandTierCombinations("TIER_1D"),
    TIER_2: expandTierCombinations("TIER_2"),
  };
  const cursors: Record<Exclude<NicheTierId, "OTHER">, number> = {
    TIER_1A: 0,
    TIER_1B: 0,
    TIER_1C: 0,
    TIER_1D: 0,
    TIER_2: 0,
  };

  const result: KeywordEntry[] = [];
  const totalCount = Object.values(buckets).reduce((acc, arr) => acc + arr.length, 0);
  let cycleIdx = 0;
  let guard = 0;

  while (result.length < totalCount && guard < totalCount * 5) {
    guard++;
    const tier = WEIGHTED_TIER_CYCLE[cycleIdx % WEIGHTED_TIER_CYCLE.length];
    cycleIdx++;
    const arr = buckets[tier];
    if (cursors[tier] < arr.length) {
      result.push(arr[cursors[tier]++]);
    }
  }

  return result;
}

export function loadScoutKeywordState(stateFilePath?: string): ScoutKeywordStateStore {
  const targetPath =
    stateFilePath || path.join(process.cwd(), "src", "data", "scout-keyword-state.json");
  try {
    if (fs.existsSync(/*turbopackIgnore: true*/ targetPath)) {
      const parsed = JSON.parse(
        fs.readFileSync(/*turbopackIgnore: true*/ targetPath, "utf-8")
      ) as ScoutKeywordStateStore;
      if (parsed && typeof parsed.keywords === "object") {
        return parsed;
      }
    }
  } catch {
    // fallback vuoto
  }
  return { updatedAt: new Date(0).toISOString(), keywords: {} };
}

export function saveScoutKeywordState(
  store: ScoutKeywordStateStore,
  stateFilePath?: string
): void {
  const targetPath =
    stateFilePath || path.join(process.cwd(), "src", "data", "scout-keyword-state.json");
  try {
    store.updatedAt = new Date().toISOString();
    fs.mkdirSync(/*turbopackIgnore: true*/ path.dirname(targetPath), { recursive: true });
    fs.writeFileSync(/*turbopackIgnore: true*/ targetPath, JSON.stringify(store, null, 2) + "\n", "utf-8");
  } catch {
    // ignore su FS read-only
  }
}

export function recordKeywordOutcome(
  store: ScoutKeywordStateStore,
  keyword: string,
  discoveredCount: number,
  nowMs = Date.now()
): void {
  const key = keyword.trim().toLowerCase();
  const prev = store.keywords[key];
  store.keywords[key] = {
    lastRunAt: new Date(nowMs).toISOString(),
    discoveredCount,
    emptyStreak: discoveredCount > 0 ? 0 : (prev?.emptyStreak || 0) + 1,
  };
}

/**
 * Restituisce la coda giornaliera prioritizzata di keyword:
 * 1. Mantiene la distribuzione pesata sui tier con risposta reale più alta (53% 1A, 20% 1B, 13% 1C, 7% 1D, 7% 2)
 * 2. Salta (spostandole in fondo come fallback) le keyword esaurite negli ultimi `cooldownDays` giorni
 * 3. Ruota deterministicamente per giorno dell'anno per coprire sempre province/verticali freschi
 */
export function buildPrioritizedKeywordQueue(options?: {
  state?: ScoutKeywordStateStore;
  nowMs?: number;
  cooldownDays?: number;
}): KeywordEntry[] {
  const nowMs = options?.nowMs ?? Date.now();
  const cooldownMs = (options?.cooldownDays ?? 21) * 86400000;
  const stateMap = options?.state?.keywords || {};
  const dayOfYear = Math.floor(nowMs / 86400000);

  const tierKeys: Array<Exclude<NicheTierId, "OTHER">> = [
    "TIER_1A",
    "TIER_1B",
    "TIER_1C",
    "TIER_1D",
    "TIER_2",
  ];

  // Ruota e filtra per cooldown ciascun tier indipendentemente PRIMA dell'interleaving pesato,
  // così ogni giorno dell'anno parte col mix esatto 53% 1A / 20% 1B / 13% 1C / 7% 1D / 7% 2.
  const freshBuckets = {} as Record<Exclude<NicheTierId, "OTHER">, KeywordEntry[]>;
  const coolingBuckets = {} as Record<Exclude<NicheTierId, "OTHER">, KeywordEntry[]>;

  for (const tier of tierKeys) {
    const raw = expandTierCombinations(tier);
    const offset = raw.length > 0 ? (dayOfYear * 7) % raw.length : 0;
    const rotated = [...raw.slice(offset), ...raw.slice(0, offset)];
    const fresh: KeywordEntry[] = [];
    const cooling: Array<{ entry: KeywordEntry; lastRunMs: number }> = [];

    for (const entry of rotated) {
      const rec = stateMap[entry.keyword.toLowerCase()];
      if (!rec) {
        fresh.push(entry);
        continue;
      }
      const lastRunMs = new Date(rec.lastRunAt || 0).getTime();
      const isExhaustedRecently =
        rec.emptyStreak >= 1 && nowMs - lastRunMs < cooldownMs;
      const ranToday = nowMs - lastRunMs < 18 * 3600000;
      if (isExhaustedRecently || ranToday) {
        cooling.push({ entry, lastRunMs });
      } else {
        fresh.push(entry);
      }
    }

    cooling.sort((a, b) => a.lastRunMs - b.lastRunMs);
    freshBuckets[tier] = fresh;
    coolingBuckets[tier] = cooling.map((c) => c.entry);
  }

  const interleaveBuckets = (
    buckets: Record<Exclude<NicheTierId, "OTHER">, KeywordEntry[]>
  ): KeywordEntry[] => {
    const cursors: Record<Exclude<NicheTierId, "OTHER">, number> = {
      TIER_1A: 0,
      TIER_1B: 0,
      TIER_1C: 0,
      TIER_1D: 0,
      TIER_2: 0,
    };
    const total = tierKeys.reduce((acc, t) => acc + buckets[t].length, 0);
    const out: KeywordEntry[] = [];
    let cycleIdx = 0;
    let guard = 0;
    while (out.length < total && guard < total * 8 + 100) {
      guard++;
      const tier = WEIGHTED_TIER_CYCLE[cycleIdx % WEIGHTED_TIER_CYCLE.length];
      cycleIdx++;
      if (cursors[tier] < buckets[tier].length) {
        out.push(buckets[tier][cursors[tier]++]);
      }
    }
    return out;
  };

  return [...interleaveBuckets(freshBuckets), ...interleaveBuckets(coolingBuckets)];
}

export function classifyLeadNicheTier(
  lead: Pick<LeadConfig, "slug" | "archetype" | "meta" | "content">,
  searchKeyword?: string
): NicheTierId {
  const identityBlob = `${searchKeyword || ""} ${lead.slug || ""} ${lead.meta?.companyName || ""}`.toLowerCase();
  // Evita falsi positivi di imprese di pulizie ("pulizia vetrate/finestre") classificate come Serramenti
  if (/\bpulizi|\bigienizz|\bsanificaz|impresa di puliz/i.test(identityBlob)) {
    return "OTHER";
  }

  const blob = [
    identityBlob,
    lead.content?.heroHeadline || "",
    lead.content?.heroSubheadline || "",
  ]
    .join(" ")
    .toLowerCase();

  if (
    /serrament|infiss|pergol|vetrat|tende da sole|finestr|porton|blindat|persian|oscurant|zanzarier|tapparell|chiusur/.test(
      blob
    )
  ) {
    return "TIER_1A";
  }
  if (
    /carrelli elevat|scaffalatur|porte rapid|ascensor|montacarich|logistic|piattaforme aere|baie di carico|movimentaz/.test(
      blob
    )
  ) {
    return "TIER_1C";
  }
  if (
    /fotovoltaic|solare|pompe di calore|climatizz|condizionat|caldai|efficientamento|esco\b|hvac|termoidraulic/.test(
      blob
    )
  ) {
    return "TIER_1B";
  }
  if (
    /depurazion|aspirazion|trattamento aria|compressori|antincend|filtrazion|oleodinamic|pneumatic/.test(
      blob
    )
  ) {
    return "TIER_1D";
  }
  if (
    /automazion|quadri elettr|packaging|confezion|robot|macchinar/.test(blob)
  ) {
    return "TIER_2";
  }
  return "OTHER";
}

const NICHE_TIER_PRIORITY_BONUS: Record<NicheTierId, number> = {
  TIER_1A: 35,
  TIER_1C: 28,
  TIER_1B: 26,
  TIER_1D: 18,
  TIER_2: 12,
  OTHER: 0,
};

/**
 * Calcola un punteggio CMO deterministico di priorità di conversione (0-180+)
 * per ordinare le code Step 1, Step 2, Step 3 e Step 4 al posto del semplice FIFO.
 */
export function computeLeadConversionPriority(
  lead: LeadConfig,
  context?: {
    demoVisitsCount?: number;
    waitDays?: number;
    searchKeyword?: string;
    isNewlyScouted?: boolean;
  }
): { score: number; tier: NicheTierId } {
  const tier = classifyLeadNicheTier(lead, context?.searchKeyword);
  let score = NICHE_TIER_PRIORITY_BONUS[tier];

  // 1. Segnale Ads attivo (+24): dolore economico immediato da LCP mobile lento
  if (lead.audit?.runsAds) {
    score += 24;
  }

  // 2. Qualità casella & presenza decisore diretto
  const emailScore = lead.meta?.emailScore ?? 0;
  if (emailScore >= 60) {
    score += 28;
  } else if (emailScore >= 40) {
    score += 16;
  }
  if (lead.meta?.decisionMakerFirstName && lead.meta.decisionMakerFirstName.trim().length >= 2) {
    score += 12;
  }

  const email = (lead.meta?.targetEmail || "").trim().toLowerCase();
  const domain = email.includes("@") ? email.split("@")[1] : "";
  if (domain) {
    if (!FREE_MAIL_DOMAINS.has(domain)) {
      score += 10;
    } else if (LEGACY_CONSUMER_DOMAINS.has(domain)) {
      score -= 18;
    }
  }

  // 3. Gravità dolore mobile (LCP)
  const lcp = lead.audit?.originalLcpSeconds ?? 0;
  if (lcp >= 8.0) score += 12;
  else if (lcp >= 6.0) score += 7;
  else if (lcp >= 5.0) score += 3;

  // 4. Intento attivo dimostrato (visite umane alla demo in demo-visits.json)
  const visits = context?.demoVisitsCount ?? 0;
  if (visits > 0) {
    score += 45 + Math.min(15, visits * 5);
  }

  // 5. Aging moderato (evita starvation dei lead maturi senza sacrificare i Tier 1)
  if (context?.waitDays && context.waitDays > 0) {
    score += Math.min(15, Math.floor(context.waitDays));
  }

  // 6. Leggero boost ai lead appena scoutati in Step 1 (freshness)
  if (context?.isNewlyScouted) {
    score += 8;
  }

  return { score, tier };
}
