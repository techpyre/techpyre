# Report Giornaliero Outbound - TechPyre Studio (2026-12-15)

- **Finestra esecuzione:** `15/12/2026, 09:00:25` -> `15/12/2026, 09:32:32` (Europe/Rome · ~32 min)
- **Script:** `scripts/daily-outbound-automation.mjs`
- **Policy attiva:** Step 1 `35/g` · Step 2 `30/g` (delay `>= 3g`) · Step 3 `12/g` · Step 4 `8/g` · Jitter `7.5-16.5s`
- **Google Drive CRM:** https://docs.google.com/spreadsheets/d/12rHG46b8sG64BTFQA1gMWNPfBfXBekMD/edit (`synced: true`)
- **Notion CRM:** `synced: false` (NOTION_TOKEN non configurato in .env.local)
- **GitHub & Deploy:** commit selettivo automatico su `origin/main` (solo `src/data/`, `public/leads/`, `TechPyre_Outbound_CRM.xlsx`, `reports/`) + deploy Vercel Production

---

## 1. Triage Inbox Pre-Run (Fase 0 IMAP Read-Only)

- Messaggi ispezionati: **4** (nuovi elaborati: **4**)
- **Nuovi HOT_LEAD rilevati:** **0**
- **Opportunità White-Label Agenzie:** **0**
- **Disiscrizioni -> BLACKLISTED:** 0
- **Bounce permanenti -> INVALID:** 3
- **Ticket bot -> INVALID:** 0

---

## 2. Bilancio Invii & Stato Database CRM

| Fase | Inviati Oggi | Target / Disponibili | Mix Nicchie (Tier) |
|---|---:|---|---|
| **Step 1** (Scouting + First Touch) | **35** | target 35 (15 keyword) | `{"TIER_1A":10,"TIER_1B":20,"TIER_1C":3,"TIER_1D":2}` |
| **Step 2** (Follow-Up In-Thread + Demo) | **30** | max 30 (su 164 pronti) | `{"TIER_1D":3,"TIER_1B":2,"TIER_1A":22,"TIER_1C":3}` |
| **Step 3** (Value Drop + WhatsApp) | **12** | max 12 (su 708 pronti) | `{"TIER_1C":1,"TIER_1A":9,"TIER_1B":1,"TIER_1D":1}` |
| **Step 4** (Breakup) | **8** | max 8 (su 68 pronti) | `{"TIER_1A":6,"TIER_1B":1,"TIER_1D":1}` |
| **Totale invii oggi** | **85** | max 85/g | - |

- **Database CRM a fine giornata:** Totale `1322` · **Hot Lead `4`** · Step 1 `205` · Step 2 `788` · Step 3 `108` · Step 4 `144` · New `2` · Invii storici `2814`

## 3. Step 1 Inviati Oggi (35)
| # | Slug | Azienda | Città | Email | LCP | Tier / Score |
|---|---|---|---|---|---|---|
| 1 | `pillosioserramenti` | PILLOSIO srl | Villanova della Cartera | `info@pillosioserramenti.com` | 8s | TIER_1A (P:89) |
| 2 | `pipanserramenti` | Pipan Serramenti | Duino-Aurisina | `info@pipanserramenti.com` | 9s | TIER_1A (P:89) |
| 3 | `sibingegneria` | SIB Ingegneria e Sicurezza | Tombolo | `info@sibingegneria.it` | 5.2s | TIER_1B (P:71) |
| 4 | `sossaicostruzioni` | Impresa Sossai S.r.l. | Susegana | `info@sossai.it` | 7.8s | TIER_1C (P:53) |
| 5 | `impedilegarbinisottofondiperpavimenti` | Impresa Edile Garbini Attilio Paolo | La Spezia | `ediliziagarbini@gmail.com` | 5s | TIER_1B (P:37) |
| 6 | `farioli` | Farioli | Novara | `info@farioli.it` | 12.4s | TIER_1C (P:58) |
| 7 | `misterpreventivo` | Mister Preventivo | Milano | `info@misterpreventivo.it` | 5.3s | TIER_1C (P:49) |
| 8 | `stylserre` | Stylserre snc | Dueville | `info@stylserre.com` | 5.1s | TIER_1B (P:71) |
| 9 | `vivaizanella` | Vivai Zanella di Giuseppe e Francesco | Malo | `vivai@vivaizanella.com` | 7.4s | TIER_1B (P:67) |
| 10 | `operaverdegiardini` | Opera Verde di Zarantonello Nicolò | Rettorgole | `info@operaverdegiardini.it` | 16.4s | TIER_1B (P:56) |
| 11 | `borongiardiniere` | AREA VERDE DI BORON MATTEO | Borgo Veneto | `info@borongiardiniere.it` | 7.7s | TIER_1B (P:51) |
| 12 | `dalmasoriccardo` | Giardinaggio Dal Maso | Montorso Vicentino | `dalmaricc@gmail.com` | 9.5s | TIER_1B (P:46) |
| 13 | `igiardinidiandrea` | Giardini di Andrea | Noventa Vicentina | `andrea.giardinidiandrea@gmail.com` | 12.6s | TIER_1B (P:46) |
| 14 | `fratellibruscato` | F.lli Bruscato Scavi e Demolizioni S.r.l. | Monticello Conte Otto | `fratellibruscato@gmail.com` | 7.7s | TIER_1B (P:41) |
| 15 | `vivaimorosergio` | Vivai Moro Sergio | Vigonovo | `vivaimorosergio@gmail.com` | 6.4s | TIER_1B (P:41) |
| 16 | `isolcasa` | Isolcasa | Corinaldo | `info@isolcasa.net` | 18s | TIER_1A (P:65) |
| 17 | `sotec` | Yourbiz srl | Almenno San Bartolomeo | `contact@sotec.it` | 5.2s | TIER_1D (P:39) |
| 18 | `ecocalor` | Ecocalor | Piateda | `ecocalorsrl@gmail.com` | 15.1s | TIER_1D (P:38) |
| 19 | `demercantifrancesco` | Demercanti Francesco | Omegna | `demercantifrancesco@alice.it` | 14.7s | TIER_1B (P:28) |
| 20 | `bredasys` | Breda Sistemi Industriali Spa | Sequals | `breda@bredasys.com` | 7.5s | TIER_1A (P:76) |
| 21 | `italjolly` | Ital Jolly srl | San Pietro Mosezzo | `info@italjolly.it` | 14s | TIER_1A (P:65) |
| 22 | `aluser` | ALUSER SRL | Vittuone | `info@aluser.com` | 8s | TIER_1A (P:65) |
| 23 | `soluzionicasanovara` | Soluzioni Casa | Novara | `info@soluzionicasanovara.it` | 6.5s | TIER_1A (P:60) |
| 24 | `artelegnonovara` | ARTE LEGNO S.A.S. DI SIRIANNI CLAUDIO & C. | Novara | `arte.legno2003@libero.it` | 9.4s | TIER_1A (P:37) |
| 25 | `serramentiminimal` | Minimal Serramenti | Oderzo | `info@serramentiminimal.com` | 6.6s | TIER_1A (P:60) |
| 26 | `gi-erre` | Gi Erre | Montebello Vicentino | `info@gi-erre.it` | 5.7s | TIER_1B (P:71) |
| 27 | `caliaroimpianti` | Caliaro Impianti Srl | Chiampo | `caliaroimpianti@gmail.com` | 14.8s | TIER_1B (P:70) |
| 28 | `civercoperture` | CIVER S.C. | San Giovanni Lupatoto | `info@civercoperture.it` | 10.4s | TIER_1B (P:56) |
| 29 | `sieisrl` | S.I.E.I. | Quinto Vicentino | `info@sieisrl.it` | 12.1s | TIER_1B (P:56) |
| 30 | `termoidraulicabusetto` | Termoidraulica Busetto Sas | Montecchio Maggiore | `info@termoidraulicabusetto.it` | 12.6s | TIER_1B (P:56) |
| 31 | `girardellosrl` | Girardello srl | Olmo | `info@girardellosrl.com` | 7.9s | TIER_1B (P:51) |
| 32 | `selectaclima` | Selecta SRL | Costabissara | `progetti@selectaclima.it` | 6.6s | TIER_1B (P:51) |
| 33 | `else` | El.Se. | Piovene Rocchette | `info@else.vi.it` | 5.9s | TIER_1B (P:47) |
| 34 | `iacuzzifalegnameria` | Falegnameria Meccanica Iacuzzi Serramenti | San Giorgio della Richinvelda | `info@iacuzzifalegnameria.it` | 7.6s | TIER_1A (P:60) |
| 35 | `mzimpiantifotovoltaici` | M.Z. Impianti Elettrici e Fotovoltaici | Aviano | `info@mzimpiantifotovoltaici.it` | 8.7s | TIER_1B (P:56) |

## 4. Step 2 Inviati Oggi (30)
| # | Slug | Azienda | Email | Tier / Score |
|---|---|---|---|---|
| 1 | `biesseclean` | Biesseclean Srl | `simone@biesseclean.it` | TIER_1D (P:90) |
| 2 | `servicebintek` | Service Bintek | `marco.busca@servicebintek.it` | TIER_1B (P:86) |
| 3 | `paludetto` | FALEGNAMERIA ARTIGIANA PALUDETTO srl | `info@paludetto.it` | TIER_1A (P:84) |
| 4 | `strazzarino` | Giulio Strazzarino | `patrizia@strazzarino.it` | TIER_1C (P:81) |
| 5 | `isoedilsrl` | Isoedil | `info@isoedilsrl.it` | TIER_1A (P:79) |
| 6 | `grandin` | GestionaleAuto.com S.r.l. | `info@grandin.it` | TIER_1B (P:75) |
| 7 | `edilevetro` | EdileVetro | `edilevetro@edilevetro.it` | TIER_1C (P:69) |
| 8 | `edilplastix` | Edilplastix Serramenti Padova | `edilplastix@gmail.com` | TIER_1A (P:65) |
| 9 | `panarottoserramenti` | Panarotto Serramenti S.r.l. | `info@panarottoserramenti.com` | TIER_1A (P:61) |
| 10 | `lartigianaavvolgibili` | L'Artigiana Avvolgibili | `info@lartigianaavvolgibili.it` | TIER_1A (P:61) |
| 11 | `fatasas` | Fa.Ta. | `tecnico@fatasas.com` | TIER_1A (P:61) |
| 12 | `cortesefratelli` | Cortese Fratelli | `info@cortesefratelli.it` | TIER_1A (P:61) |
| 13 | `brodescoangelo-tende` | BRODESCO ANGELO TENDE | `info@brodescoangelo-tende.it` | TIER_1A (P:61) |
| 14 | `leaderserviceportegarage` | Leader Service Serramenti & Porte da Garage | `info@leaderserviceportegarage.it` | TIER_1A (P:61) |
| 15 | `tvmp` | TVMP SRL | `tvmp@tvmp.it` | TIER_1D (P:60) |
| 16 | `smpiave` | SERRAMENTI METALLICI PIAVE srl | `info@smpiave.it` | TIER_1A (P:60) |
| 17 | `silvelox` | Silvelox Group SpA Up&Up | `info@silvelox.it` | TIER_1A (P:60) |
| 18 | `cadorincarpenterie` | Cadorin Carpenterie srl | `info@cadorincarpenterie.it` | TIER_1A (P:60) |
| 19 | `benvenuto` | Benvenuto Mastri Vetrai | `comm@benvenuto.it` | TIER_1A (P:60) |
| 20 | `cibinoutdoorproject` | Cibin Protezioni Solari | `info@cibinoutdoorproject.com` | TIER_1A (P:60) |
| 21 | `bebmontaggi` | B&B Montaggi S.r.l. | `info@bebmontaggi.it` | TIER_1A (P:60) |
| 22 | `falegnameriaellegi` | Falegnamerie Ellegi Snc. | `info@falegnameriaellegi.it` | TIER_1A (P:58) |
| 23 | `lem-tendecolori` | Lem - tende e colori | `info@lem-tendecolori.it` | TIER_1A (P:57) |
| 24 | `serramentidesignvr` | X-T9 | `info@serramentidesignvr.com` | TIER_1A (P:57) |
| 25 | `recimpiantifossano` | R. & C. s.n.c. Impianti | `info@recimpiantifossano.com` | TIER_1A (P:57) |
| 26 | `zordanserramenti` | Zordan Serramenti | `info@zordanserramenti.it` | TIER_1A (P:57) |
| 27 | `studioursopanizzon` | Studio Urso Panizzon | `studio@studioursopanizzon.it` | TIER_1D (P:57) |
| 28 | `italdem` | Italdem | `info@italdem.com` | TIER_1C (P:56) |
| 29 | `progettocasaservizi` | Progetto Casa | `info@progettocasaservizi.it` | TIER_1A (P:56) |
| 30 | `fpsistem` | FP SISTEM DI FECCHIO FEDERICO | `info@fpsistem.it` | TIER_1A (P:56) |

## 5. Step 3 Inviati Oggi (12)
`metaltarghe`, `nicolifalegnameria`, `progettorinnovo`, `amkblindati`, `gruppoclima`, `sistelautomazioni`, `molaro`, `ponzioaluminium`, `serramentievetrate`, `borman`, `papillofrancesco`, `gonzatoserramentiudine`

## 6. Step 4 Breakup Inviati Oggi (8)
`perinifinestre`, `sistemifotovoltaici`, `sikurhome`, `lacasadelserramento`, `bortolettoserramenti`, `menolli`, `prosystemitalia`, `dfserramentisrl`

## 7. Avvisi & Anomalie Rilevate
- Nessuna anomalia rilevata durante l'esecuzione.
