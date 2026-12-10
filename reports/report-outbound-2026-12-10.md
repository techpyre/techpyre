# Report Giornaliero Outbound - TechPyre Studio (2026-12-10)

- **Finestra esecuzione:** `10/12/2026, 09:00:23` -> `10/12/2026, 09:33:58` (Europe/Rome · ~34 min)
- **Script:** `scripts/daily-outbound-automation.mjs`
- **Policy attiva:** Step 1 `35/g` · Step 2 `30/g` (delay `>= 3g`) · Step 3 `12/g` · Step 4 `8/g` · Jitter `7.5-16.5s`
- **Google Drive CRM:** https://docs.google.com/spreadsheets/d/12rHG46b8sG64BTFQA1gMWNPfBfXBekMD/edit (`synced: true`)
- **Notion CRM:** `synced: false` (NOTION_TOKEN non configurato in .env.local)
- **GitHub & Deploy:** commit selettivo automatico su `origin/main` (solo `src/data/`, `public/leads/`, `TechPyre_Outbound_CRM.xlsx`, `reports/`) + deploy Vercel Production

---

## 1. Triage Inbox Pre-Run (Fase 0 IMAP Read-Only)

- Messaggi ispezionati: **0** (nuovi elaborati: **0**)
- **Nuovi HOT_LEAD rilevati:** **0**
- **Opportunità White-Label Agenzie:** **0**
- **Disiscrizioni -> BLACKLISTED:** 0
- **Bounce permanenti -> INVALID:** 0
- **Ticket bot -> INVALID:** 0

---

## 2. Bilancio Invii & Stato Database CRM

| Fase | Inviati Oggi | Target / Disponibili | Mix Nicchie (Tier) |
|---|---:|---|---|
| **Step 1** (Scouting + First Touch) | **35** | target 35 (19 keyword) | `{"TIER_1A":14,"TIER_1B":8,"TIER_1C":5,"TIER_1D":6,"TIER_2":2}` |
| **Step 2** (Follow-Up In-Thread + Demo) | **30** | max 30 (su 104 pronti) | `{"TIER_1C":1,"TIER_1B":9,"TIER_1A":7,"OTHER":10,"TIER_1D":1,"TIER_2":2}` |
| **Step 3** (Value Drop + WhatsApp) | **12** | max 12 (su 624 pronti) | `{"TIER_1A":3,"TIER_1B":2,"TIER_1D":1,"OTHER":2,"TIER_2":2,"TIER_1C":2}` |
| **Step 4** (Breakup) | **8** | max 8 (su 56 pronti) | `{"TIER_1A":5,"OTHER":2,"TIER_1B":1}` |
| **Totale invii oggi** | **85** | max 85/g | - |

- **Database CRM a fine giornata:** Totale `1216` · **Hot Lead `4`** · Step 1 `194` · Step 2 `734` · Step 3 `96` · Step 4 `120` · New `1` · Invii storici `2559`

## 3. Step 1 Inviati Oggi (35)
| # | Slug | Azienda | Città | Email | LCP | Tier / Score |
|---|---|---|---|---|---|---|
| 1 | `panarottoserramenti` | Panarotto Serramenti S.r.l. | Sarego | `info@panarottoserramenti.com` | 19.6s | TIER_1A (P:65) |
| 2 | `lartigianaavvolgibili` | L'Artigiana Avvolgibili | Gazzo | `info@lartigianaavvolgibili.it` | 21.1s | TIER_1A (P:65) |
| 3 | `fatasas` | Fa.Ta. | Piovene Rocchette | `tecnico@fatasas.com` | 13s | TIER_1A (P:65) |
| 4 | `progettocasaservizi` | Progetto Casa | Spinea | `info@progettocasaservizi.it` | 7.3s | TIER_1A (P:60) |
| 5 | `cortesefratelli` | Cortese Fratelli | Bassano del Grappa | `info@cortesefratelli.it` | 18.3s | TIER_1A (P:65) |
| 6 | `fpsistem` | FP SISTEM DI FECCHIO FEDERICO | Padova | `info@fpsistem.it` | 7.5s | TIER_1A (P:60) |
| 7 | `nobiliimpianti` | Nobili Impianti Termoidraulica | Ospedaletto | `info@nobiliimpianti.com` | 7.5s | TIER_1B (P:51) |
| 8 | `becocostruzioni` | Beco Costruzioni srl | Santa Maria a Monte | `info@becocostruzioni.com` | 7.4s | TIER_1B (P:51) |
| 9 | `tvmrent` | TVM RENT S.R.L. | San Fior | `info@tvmrent.it` | 13.3s | TIER_1C (P:82) |
| 10 | `miozzocarrellielevatori` | Miozzo | Paese | `commerciale@miozzocarrellielevatori.it` | 6.4s | TIER_1C (P:69) |
| 11 | `gimaservicegroup` | Gima Service S.r.l. | Rivalta di Torino | `info@gimaservicegroup.it` | 8.4s | TIER_1C (P:58) |
| 12 | `adriaticaindustriale` | ADRIATICA INDUSTRIALE MACCHINE Srl | Due Carrare | `info@adriaticaindustriale.com` | 6.5s | TIER_1C (P:53) |
| 13 | `newcalorsrl` | Newcalor S.r.l. - Riscaldamento | Ospedaletto | `info@newcalorsrl.it` | 13.7s | TIER_1B (P:56) |
| 14 | `marinozzienergia` | Marinozzi Riscaldamento e Condizionamento | Livorno | `marinozzigiuseppe@tin.it` | 9.7s | TIER_1B (P:28) |
| 15 | `pagliaroserramenti` | Serramenti e Cancelli di Roberto Pagliaro | Campagnola | `pagliaroserramenti@gmail.com` | 8.4s | TIER_1A (P:55) |
| 16 | `tvmp` | TVMP SRL | Fiorenzuola d'Arda | `tvmp@tvmp.it` | 9s | TIER_1D (P:64) |
| 17 | `campanamirco` | Campana Mirco e Figli | Boretto | `export@campanamirco.it` | 5.4s | TIER_1D (P:51) |
| 18 | `bebmoulding` | B&B injection moulding | Correggio | `beb@bebmoulding.it` | 11.6s | TIER_1D (P:48) |
| 19 | `mgstampi` | Cava.Mg S.r.l | Bibbiano | `info@mgstampi.com` | 10s | TIER_1D (P:48) |
| 20 | `poldimichele` | Poldi Michele | Brescello | `info@poldimichele.it` | 8.8s | TIER_1D (P:48) |
| 21 | `vertexpistons` | Vertex | Cadelbosco di sopra | `info@vertexpistons.com` | 14.4s | TIER_1D (P:48) |
| 22 | `gasparini-spa` | GASPARINI S.p.A. | Mirano | `info@gasparini-spa.com` | 6.5s | TIER_1C (P:77) |
| 23 | `idrosanitaria` | Idrosanitaria Piave S.p.A. | San Donà di Piave | `info@idrosanitaria.net` | 10.5s | TIER_1B (P:56) |
| 24 | `lenergy` | Lenergy Spa | Calcinaia | `customercare@lenergy.it` | 6.1s | TIER_1B (P:51) |
| 25 | `ceramichegrimaldi` | Ceramiche Grimaldi S.r.l. | San Marzano sul Sarno | `info@ceramichegrimaldi.it` | 6.8s | TIER_1B (P:51) |
| 26 | `viptende` | Vip Tende - Tende da Sole e Coperture | Mirano | `viptende@viptende.it` | 12.3s | TIER_1A (P:105) |
| 27 | `brodescoangelo-tende` | BRODESCO ANGELO TENDE | Torri di Quartesolo | `info@brodescoangelo-tende.it` | 20.3s | TIER_1A (P:65) |
| 28 | `catisrl` | C.A.T.I. | Montirone | `info@catisrl.com` | 12.8s | TIER_2 (P:42) |
| 29 | `elettrotecnicabarbieri` | Elettrotecnica Barbieri | Chiari | `info@elettrotecnicabarbieri.it` | 9.2s | TIER_2 (P:42) |
| 30 | `falegnameriemoderne` | Falegnamerie Moderne | Pianiga | `info@falegnameriemoderne.com` | 10.3s | TIER_1A (P:89) |
| 31 | `franchettidanilo` | Franchetti & Olma | Ponte San Nicolò | `franchettidanilo33@gmail.com` | 7s | TIER_1A (P:74) |
| 32 | `leaderserviceportegarage` | Leader Service Serramenti & Porte da Garage | Trebaseleghe | `info@leaderserviceportegarage.it` | 12.5s | TIER_1A (P:65) |
| 33 | `falegnameriaossari` | testi | Cagnola | `falegnameriaossari@gmail.com` | 8.2s | TIER_1A (P:55) |
| 34 | `climainn` | Clima Inn | Ponsacco | `info@climainn.it` | 10.9s | TIER_1B (P:56) |
| 35 | `casainout` | Casa in & Out | Codevigo | `info@casainout.it` | 7s | TIER_1A (P:60) |

## 4. Step 2 Inviati Oggi (30)
| # | Slug | Azienda | Email | Tier / Score |
|---|---|---|---|---|
| 1 | `nevascensori` | Nev Elevator | `info@nevascensori.com` | TIER_1C (P:54) |
| 2 | `termoidraulicafc` | Termoidraulica Fc | `info@termoidraulicafc.it` | TIER_1B (P:54) |
| 3 | `baitanserramenti` | Baitan Serramenti | `info@baitanserramenti.com` | TIER_1A (P:54) |
| 4 | `erregi-impianti` | Erregi Impianti | `info@erregi-impianti.com` | TIER_1A (P:54) |
| 5 | `sta-stampi` | STA S.P.A. | `sta-stampi@sta-stampi.com` | OTHER (P:53) |
| 6 | `alpilaser` | Alpilaser | `preventivi@alpilaser.it` | OTHER (P:53) |
| 7 | `recoveritalia` | Tutti i diritti riservati | `info@recoveritalia.it` | TIER_1B (P:53) |
| 8 | `subitoserramenti` | subito serramenti di Galli Alessandro | `subitoserramentibrescia@gmail.com` | TIER_1A (P:53) |
| 9 | `serramentiserall` | Serall | `serallimperia@gmail.com` | TIER_1A (P:53) |
| 10 | `blindoserramentifirenze` | Blindo Serramenti | `blindo.serramenti.fi@gmail.com` | TIER_1A (P:53) |
| 11 | `comfortsystem` | Comfort System | `comfort.system1@gmail.com` | TIER_1B (P:52) |
| 12 | `fcmappanoimpianti` | F.C. MAPPANO IMPIANTI | `fcmappanoimpianti@gmail.com` | TIER_1B (P:52) |
| 13 | `abicasa` | ABICASA | `info@abicasa.it` | TIER_1B (P:52) |
| 14 | `mattiolispa` | Mattioli Spa | `info@mattiolispa.it` | TIER_1D (P:52) |
| 15 | `gasliquidi` | Deposito Gas Liquidi srls | `info@gasliquidi.it` | TIER_1B (P:52) |
| 16 | `vetraiomonzacavaleri` | Vetraio | `cavaleri.monza@gmail.com` | TIER_1A (P:51) |
| 17 | `simpelweb` | Simpel Impianti Elettrici | `simpel@simpelweb.it` | TIER_2 (P:51) |
| 18 | `tecnowooditalia` | Tecno Wood | `commerciale@tecnowooditalia.com` | OTHER (P:50) |
| 19 | `monisergio` | Moni Sergio S.r.l. - Riscaldamento | `info@monisergio.it` | TIER_1B (P:50) |
| 20 | `eargroup` | Ear Group Impianti Fotovoltaici | `info@eargroup.it` | TIER_1B (P:50) |
| 21 | `serramentiallsystem` | All System | `serramentiallsystem@gmail.com` | TIER_1A (P:49) |
| 22 | `frantoiofondovalle` | Frantoio Fondovalle Srl | `segreteria@frantoiofondovalle.com` | OTHER (P:47) |
| 23 | `dentalfarini` | Dentalfarini Clinica Odontoiatrica | `info@dentalfarini.it` | OTHER (P:47) |
| 24 | `socialdentbrescia` | Socialdent | `manerbio@socialdentbrescia.it` | OTHER (P:47) |
| 25 | `villasantapollonia` | Villa Sant'Apollonia S.r.l. | `info@villasantapollonia.it` | OTHER (P:47) |
| 26 | `cdmverona` | C.D.M. Verona S.a.s. di Bozzini Teseo & C | `vendite@cdmverona.it` | OTHER (P:47) |
| 27 | `latermosanitariasnc` | Latermosanitariasnc | `latermosanitariasnc@gmail.com` | TIER_1B (P:46) |
| 28 | `carraragroup` | Carrara Group | `info@carraragroup.it` | TIER_2 (P:46) |
| 29 | `sevenvalley` | DENTALBLU S.R.L. | `sevenlab@sevenvalley.it` | OTHER (P:46) |
| 30 | `orio` | Studio Dentistico Stefano Orio Verona | `segreteria@orio.info` | OTHER (P:46) |

## 5. Step 3 Inviati Oggi (12)
`art-x`, `cbtecnoimpianti`, `euroacqua`, `rienergia`, `systemposa`, `wearecolor`, `errelab`, `polarisautomazioni`, `svautotrasporti`, `effe3ti`, `gsindustry`, `serviceautomazioni`

## 6. Step 4 Breakup Inviati Oggi (8)
`finestreitalianeroma`, `iscomformazione`, `artigiana`, `rispostaserramenti`, `fotovoltaicoeasy`, `puntocasasnc`, `omniamultiservizi`, `sayagency`

## 7. Avvisi & Anomalie Rilevate
- Nessuna anomalia rilevata durante l'esecuzione.
