import test from "node:test";
import assert from "node:assert/strict";
import {
  decodeBodyPreview,
  decodeMimeEncodedWord,
  extractBounceRecipientEmail,
  extractSenderInfo,
  isHardBounceMessage,
  parseImapFetchResponse,
} from "@/lib/inboundSync";
import { classifyInboundReply } from "@/lib/emailService";
import {
  OUTBOUND_POLICY,
  isInternalAuditUserAgent,
  resolveSequenceStepForQuota,
} from "@/lib/outboundStrategy";

test("inboundSync parses MIME headers, sender info, UTF-8 quoted-printable, and base64 Outlook replies", () => {
  assert.equal(
    decodeMimeEncodedWord("=?utf-8?Q?Re:_KTC_Shop_=C2=B7_dispersione?="),
    "Re: KTC Shop · dispersione"
  );

  const sender = extractSenderInfo('"Andrea Direttore" <andrea.direttore@plumastudio.com>');
  assert.equal(sender.email, "andrea.direttore@plumastudio.com");
  assert.equal(sender.name, "Andrea Direttore");

  const qpBody = decodeBodyPreview("La nostra azienda =C3=A8 interessata, grazie per la disponibilit=C3=A0.");
  assert.equal(qpBody, "La nostra azienda è interessata, grazie per la disponibilità.");

  const b64 = Buffer.from("Mi scusi?\n\nIo sono Giulia Cecchi....", "utf8").toString("base64");
  assert.equal(decodeBodyPreview(b64), "Mi scusi?\n\nIo sono Giulia Cecchi....");
});

test("inboundSync detects Aruba/Exchange hard bounces and extracts the failed prospect recipient", () => {
  const arubaBounceBody = `
Delivery to the following recipients failed permanently:

   * info@studiodentisticovigorelli.it

Reason: 550 5.1.1 <info@studiodentisticovigorelli.it>: Recipient address rejected: User unknown in virtual mailbox table
Final-recipient: rfc822; info@studiodentisticovigorelli.it
`;
  assert.equal(
    isHardBounceMessage(
      "mail-daemon@pepi1sm-sfepd12.ad.aruba.it",
      "Recapito fallito",
      arubaBounceBody
    ),
    true
  );
  assert.equal(
    extractBounceRecipientEmail(arubaBounceBody),
    "info@studiodentisticovigorelli.it"
  );

  const gpdpBounceBody = `
Il recapito non =E8 riuscito per i seguenti destinatari o gruppi:
garante@gpdp.it
Final-Recipient: rfc822;garante@gpdp.it
Diagnostic-Code: smtp;550 5.1.10 RESOLVER.ADR.RecipientNotFound
`;
  assert.equal(
    isHardBounceMessage(
      "<postmaster@garanteprivacy.intranet>",
      "Non recapitabile: Per Carlo Longhi",
      gpdpBounceBody
    ),
    true
  );
  assert.equal(extractBounceRecipientEmail(gpdpBounceBody), "garante@gpdp.it");

  // Risposta umana normale non deve essere classificata come bounce
  assert.equal(
    isHardBounceMessage(
      "Nicholas Fiumaroli <fiumaroli.work@gmail.com>",
      "Re: Alla c.a. Direzione FIUMAROLI NICHOLAS",
      "Sì, grazie mille!"
    ),
    false
  );

  // Auto-responder smistamento indirizzi (caso MAIE SPA) NON deve diventare HOT_LEAD
  const maieAuto = classifyInboundReply(
    "Buongiorno, Vi informiamo che se avete necessità potete scrivere a: per fatture, pagamenti scrivere a amministrazione@maie.it, per marketing scrivere a ufficiomarketing@maie.it",
    "Re: Alla c.a. Direzione Maie"
  );
  assert.equal(maieAuto.classification, "AUTO_REPLY_OR_TICKET");
  assert.equal(maieAuto.isHotLead, false);
});

test("OUTBOUND_POLICY, resolveSequenceStepForQuota, and bot user-agent filter stay coherent", () => {
  // Risposte manuali NON devono consumare le quote Step 1..4 del giorno
  assert.equal(resolveSequenceStepForQuota({ type: "CONVERSION_REPLY_HOT_LEAD" }), null);
  assert.equal(resolveSequenceStepForQuota({ type: "AGENCY_WHITELABEL_PITCH" }), null);
  assert.equal(resolveSequenceStepForQuota({ type: "MORTIFIED_APOLOGY_CLOSE" }), null);
  assert.equal(resolveSequenceStepForQuota({ type: "WARM_FOLLOWUP_REFERENCES" }), null);

  // Step automatici mappati esattamente
  assert.equal(resolveSequenceStepForQuota({ type: "INITIAL" }), 1);
  assert.equal(resolveSequenceStepForQuota({ type: "STEP_1" }), 1);
  assert.equal(resolveSequenceStepForQuota({ type: "FOLLOW_UP" }), 2);
  assert.equal(resolveSequenceStepForQuota({ type: "STEP_2" }), 2);
  assert.equal(resolveSequenceStepForQuota({ type: "STEP_3" }), 3);
  assert.equal(resolveSequenceStepForQuota({ type: "STEP_4" }), 4);
  assert.equal(resolveSequenceStepForQuota({ stepNumber: 3, type: "CUSTOM" }), 3);

  // Filtro bot consistente per visite demo
  assert.equal(isInternalAuditUserAgent("Mozilla/5.0 HeadlessChrome TechPyreAudit"), true);
  assert.equal(isInternalAuditUserAgent("WhatsApp/2.23"), true);
  assert.equal(
    isInternalAuditUserAgent("Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1"),
    false
  );

  // Limiti deliverability coerenti (totale <= 85/giorno per singola casella Aruba)
  const maxDailyTotal =
    OUTBOUND_POLICY.step1DailyLimit +
    OUTBOUND_POLICY.step2DailyLimit +
    OUTBOUND_POLICY.step3DailyLimit +
    OUTBOUND_POLICY.step4DailyLimit;
  assert.equal(maxDailyTotal, 85);
  assert.ok(OUTBOUND_POLICY.step2MinDelayDays >= 3);
  assert.ok(OUTBOUND_POLICY.jitterMinMs >= 7000);
});

test("parseImapFetchResponse preserves first message at byte 0 and multi-message batches", () => {
  const single =
    "* 1 FETCH (UID 42 BODY[HEADER.FIELDS (FROM SUBJECT DATE IN-REPLY-TO)] {78}\r\n" +
    "From: Mario <mario@azienda.it>\r\n" +
    "Subject: Re: Test\r\n" +
    "Date: Tue, 1 Dec 2026 10:00:00 +0100\r\n\r\n" +
    "BODY[TEXT]<0> {12}\r\n" +
    "Interessato!)\r\nA4 OK Fetch completed\r\n";

  const singleParsed = parseImapFetchResponse(single);
  assert.equal(singleParsed.length, 1);
  assert.equal(singleParsed[0].uid, 42);
  assert.equal(singleParsed[0].from, "Mario <mario@azienda.it>");
  assert.equal(singleParsed[0].body, "Interessato!");

  const batch =
    "* 1 FETCH (UID 101 BODY[HEADER.FIELDS (FROM SUBJECT DATE IN-REPLY-TO)] {30}\r\n" +
    "From: uno@test.it\r\nSubject: A\r\n\r\nBODY[TEXT]<0> {4}\r\nCiao)\r\n" +
    "* 2 FETCH (UID 102 BODY[HEADER.FIELDS (FROM SUBJECT DATE IN-REPLY-TO)] {30}\r\n" +
    "From: due@test.it\r\nSubject: B\r\n\r\nBODY[TEXT]<0> {2}\r\nOk)\r\nA4 OK\r\n";

  const batchParsed = parseImapFetchResponse(batch);
  assert.equal(batchParsed.length, 2);
  assert.equal(batchParsed[0].uid, 101);
  assert.equal(batchParsed[1].uid, 102);
});
