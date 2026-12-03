import test from "node:test";
import assert from "node:assert/strict";
import {
  extractCleanCompanyName,
  isHardBlockedEmail,
  migrateOldLeadConfig,
  normalizeCompanyNamePunctuation,
  selectBestDecisionMakerEmail,
} from "@/lib/scoutService";
import {
  buildAllTieredKeywords,
  buildPrioritizedKeywordQueue,
  classifyLeadNicheTier,
  computeLeadConversionPriority,
  recordKeywordOutcome,
  type ScoutKeywordStateStore,
} from "@/lib/outboundStrategy";
import type { LeadConfig } from "@/types/lead";

function makeLead(overrides: {
  slug: string;
  companyName: string;
  targetEmail: string;
  emailScore?: number;
  decisionMakerFirstName?: string | null;
  runsAds?: boolean;
  lcp?: number;
  archetype?: LeadConfig["archetype"];
}): LeadConfig {
  return {
    slug: overrides.slug,
    archetype: overrides.archetype || "local-leadgen",
    meta: {
      companyName: overrides.companyName,
      decisionMakerName: overrides.decisionMakerFirstName
        ? `${overrides.decisionMakerFirstName} Rossi`
        : `Direzione ${overrides.companyName}`,
      decisionMakerFirstName: overrides.decisionMakerFirstName ?? null,
      targetEmail: overrides.targetEmail,
      emailScore: overrides.emailScore ?? 35,
      phone: "020000000",
      city: "Milano",
      adLibraryUrl: "https://www.facebook.com/ads/library/",
      originalLandingUrl: `https://www.${overrides.slug}.it`,
      status: "CONTACTED_STEP_1",
    },
    audit: {
      originalLcpSeconds: overrides.lcp ?? 7.5,
      mobileScore: 40,
      runsAds: overrides.runsAds ?? false,
      activeAdHeadline: overrides.companyName,
      activeAdCopySummary: overrides.companyName,
      threeCriticalFlaws: ["a", "b", "c"],
    },
    theme: {
      primaryHex: "#1E3A8A",
      accentHex: "#2563EB",
      darkBgHex: "#0B1E36",
      borderRadius: "12px",
    },
    content: {
      badgeTop: overrides.companyName,
      heroHeadline: overrides.companyName,
      heroSubheadline: overrides.companyName,
      ctaButtonText: "Contatta",
      trustMicrocopy: "GDPR",
      logoLocalPath: "/logo.png",
      heroImageLocalPath: "/hero.jpg",
      quiz: {
        question1: { title: "Q1", options: ["A", "B", "C"] },
        question2: { title: "Q2", options: ["A", "B", "C"] },
        finalStepTitle: "Final",
      },
      valueProps: [],
      socialProof: { mainStatValue: "99%", mainStatLabel: "OK", reviewsSummary: "OK", testimonials: [] },
    },
    outreach: {
      emailSubject: "Test",
      emailPlainTextBody: "Test",
      followUpWithLinkBody: "Test",
    },
  };
}

test("isHardBlockedEmail blocks PEC domains, authorities, hosting and non-DM departments while allowing owner Gmail/Hotmail", () => {
  // Blocchi PEC (incluso pecimprese.it segnalato nel report)
  assert.equal(isHardBlockedEmail("eliostende@pecimprese.it"), true);
  assert.equal(isHardBlockedEmail("azienda@pec.azienda.it"), true);
  assert.equal(isHardBlockedEmail("azienda@legalmail.it"), true);
  assert.equal(isHardBlockedEmail("azienda@cert.arubapec.it"), true);

  // Blocchi autorita privacy / hosting terzi / placeholder
  assert.equal(isHardBlockedEmail("garante@gpdp.it"), true);
  assert.equal(isHardBlockedEmail("info@studiomedico.bhosting.it"), true);
  assert.equal(isHardBlockedEmail("info@mail.com"), true);
  assert.equal(isHardBlockedEmail("info@email.it"), true);

  // Blocchi reparti operativi non decisori
  assert.equal(isHardBlockedEmail("ordini@sacchettilucio.it"), true);
  assert.equal(isHardBlockedEmail("ufficiomanutenzione@climacento.it"), true);
  assert.equal(isHardBlockedEmail("magazzino@azienda.it"), true);

  // Indirizzi validi (regression guard sul bug "mail.com" -> "gmail.com" e short token "hr"/"pec")
  assert.equal(isHardBlockedEmail("fiumaroli.work@gmail.com"), false);
  assert.equal(isHardBlockedEmail("stefano.golovei@gmail.com"), false);
  assert.equal(isHardBlockedEmail("titolare@hotmail.it"), false);
  assert.equal(isHardBlockedEmail("chris@meccanicarossi.it"), false);
  assert.equal(isHardBlockedEmail("marco.pecoraro@meccanicarossi.it"), false);
});

test("selectBestDecisionMakerEmail rejects unrelated external domains and deprioritizes facility/legacy mailboxes", () => {
  const onlyThirdParty = selectBestDecisionMakerEmail(
    ["garante@gpdp.it", "info@webagencyesterna.it"],
    "https://www.studiodentisticolonghi.it"
  );
  assert.equal(onlyThirdParty.bestEmail, null);

  const facilityVsInfo = selectBestDecisionMakerEmail(
    ["info.sparkasse-arena@seab.bz.it", "info@seab.bz.it"],
    "https://www.seab.bz.it"
  );
  assert.equal(facilityVsInfo.bestEmail, "info@seab.bz.it");

  const ownerGmail = selectBestDecisionMakerEmail(
    ["fiumaroli.work@gmail.com"],
    "https://fiumarolicoperturesolari.it"
  );
  assert.equal(ownerGmail.bestEmail, "fiumaroli.work@gmail.com");
  assert.ok(ownerGmail.score > 0);
});

test("normalizeCompanyNamePunctuation and extractCleanCompanyName clean malformed names while preserving acronyms", () => {
  assert.equal(normalizeCompanyNamePunctuation("Cab s.r.l.."), "Cab s.r.l.");
  assert.equal(normalizeCompanyNamePunctuation("Riparazione Casa ."), "Riparazione Casa");
  assert.equal(normalizeCompanyNamePunctuation("Eredi Piana | Verniciatura Industriale"), "Eredi Piana");
  assert.equal(normalizeCompanyNamePunctuation("Impianti Fotovoltaici | Elettrovanni"), "Elettrovanni");
  assert.equal(normalizeCompanyNamePunctuation("s 2025 Frantoio Fondovalle Srl"), "Frantoio Fondovalle Srl");
  assert.equal(normalizeCompanyNamePunctuation("A.M.G."), "A.M.G.");
  assert.equal(normalizeCompanyNamePunctuation("AZ TRASLOCHI SOC. COOP."), "AZ TRASLOCHI SOC. COOP.");

  assert.equal(
    extractCleanCompanyName({ slug: "vermec", fallbackName: "Ver", pageTitle: "Home" }),
    "Vermec"
  );
  assert.equal(
    extractCleanCompanyName({
      slug: "mgverniciaturesrl",
      fallbackName: "Innovea 2026.",
      pageTitle: "All Right Reserved",
    }),
    "Mgverniciaturesrl"
  );
});

test("outboundStrategy builds 600+ tiered keywords, respects exhaustion cooldown, and prioritizes high-converting leads", () => {
  const all = buildAllTieredKeywords();
  assert.ok(all.length >= 600, `Expected >= 600 keywords, got ${all.length}`);

  // Verifica distribuzione pesata nei primi 15 slot (8× TIER_1A = 53%)
  const first15 = all.slice(0, 15);
  const tier1aCount = first15.filter((k) => k.tier === "TIER_1A").length;
  assert.equal(tier1aCount, 8);

  // Cooldown keyword esaurite + verifica invariante 53% TIER_1A su QUALSIASI giorno dell'anno (incl. 1 Dicembre!)
  const store: ScoutKeywordStateStore = { updatedAt: new Date().toISOString(), keywords: {} };
  const nowMs = Date.UTC(2026, 11, 1, 21, 0, 0);
  const initialQueue = buildPrioritizedKeywordQueue({ state: store, nowMs, cooldownDays: 21 });
  const top15Tier1A = initialQueue.slice(0, 15).filter((k) => k.tier === "TIER_1A").length;
  assert.equal(top15Tier1A, 8, "Every day of the year must start with 8/15 TIER_1A keywords");
  const firstKw = initialQueue[0].keyword;
  recordKeywordOutcome(store, firstKw, 0, nowMs - 86400000);
  const nextQueue = buildPrioritizedKeywordQueue({ state: store, nowMs, cooldownDays: 21 });
  assert.notEqual(nextQueue[0].keyword, firstKw, "Exhausted keyword must be moved to cooldown tail");

  // Imprese di pulizia non devono essere classificate come TIER_1A Serramenti
  const cleaningLead = makeLead({
    slug: "dierrepulizie",
    companyName: "Dierre Pulizie",
    targetEmail: "diego@dierrepulizie.com",
  });
  cleaningLead.content.heroHeadline = "Pulizia vetrate e finestre per aziende";
  assert.equal(classifyLeadNicheTier(cleaningLead), "OTHER");

  // CMO Lead Conversion Priority
  const topLead = makeLead({
    slug: "italinfissi",
    companyName: "Italinfissi Serramenti",
    targetEmail: "francesca.rossi@italinfissi.it",
    emailScore: 90,
    decisionMakerFirstName: "Francesca",
    runsAds: true,
    lcp: 9.2,
  });
  const weakLead = makeLead({
    slug: "generico-srl",
    companyName: "Generico Srl",
    targetEmail: "generico@libero.it",
    emailScore: -15,
    decisionMakerFirstName: null,
    runsAds: false,
    lcp: 5.2,
    archetype: "b2b-authority",
  });

  assert.equal(classifyLeadNicheTier(topLead), "TIER_1A");
  const topPrio = computeLeadConversionPriority(topLead, { demoVisitsCount: 2, waitDays: 4 });
  const weakPrio = computeLeadConversionPriority(weakLead, { demoVisitsCount: 0, waitDays: 10 });
  assert.ok(topPrio.score > weakPrio.score + 80, `Expected strong CMO separation (${topPrio.score} vs ${weakPrio.score})`);
});

test("migrateOldLeadConfig never downgrades HOT_LEAD and preserves manual email overrides", () => {
  const hotLead = makeLead({
    slug: "fiumarolicoperturesolari-test",
    companyName: "FIUMAROLI NICHOLAS",
    targetEmail: "fiumaroli.work@gmail.com",
    emailScore: 12,
  });
  hotLead.meta.status = "HOT_LEAD";
  hotLead.meta.notes = "Ha risposto positivamente.";
  const migratedHot = migrateOldLeadConfig(hotLead, false);
  assert.equal(migratedHot.meta.status, "HOT_LEAD");
  assert.equal(migratedHot.meta.targetEmail, "fiumaroli.work@gmail.com");

  const blockedHot = makeLead({
    slug: "hot-blocked-guard",
    companyName: "Hot Guard S.r.l.",
    targetEmail: "pec@pecimprese.it",
  });
  blockedHot.meta.status = "HOT_LEAD";
  const migratedGuard = migrateOldLeadConfig(blockedHot, false);
  assert.equal(migratedGuard.meta.status, "HOT_LEAD");
});
