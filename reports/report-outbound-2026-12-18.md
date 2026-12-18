# Report Giornaliero Outbound - TechPyre Studio (2026-12-18)

- **Finestra esecuzione:** `18/12/2026, 09:00:23` -> `18/12/2026, 09:30:39` (Europe/Rome · ~30 min)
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
- **Disiscrizioni -> BLACKLISTED:** 1
- **Bounce permanenti -> INVALID:** 3
- **Ticket bot -> INVALID:** 0

---

## 2. Bilancio Invii & Stato Database CRM

| Fase | Inviati Oggi | Target / Disponibili | Mix Nicchie (Tier) |
|---|---:|---|---|
| **Step 1** (Scouting + First Touch) | **35** | target 35 (11 keyword) | `{"TIER_1A":23,"TIER_1B":8,"TIER_1D":3,"TIER_1C":1}` |
| **Step 2** (Follow-Up In-Thread + Demo) | **30** | max 30 (su 106 pronti) | `{"TIER_1C":7,"TIER_1A":11,"TIER_1B":4,"TIER_1D":6,"OTHER":2}` |
| **Step 3** (Value Drop + WhatsApp) | **12** | max 12 (su 702 pronti) | `{"TIER_1C":1,"TIER_1A":3,"TIER_1B":8}` |
| **Step 4** (Breakup) | **8** | max 8 (su 68 pronti) | `{"TIER_1A":3,"TIER_1D":2,"TIER_1B":1,"OTHER":1,"TIER_1C":1}` |
| **Totale invii oggi** | **85** | max 85/g | - |

- **Database CRM a fine giornata:** Totale `1426` · **Hot Lead `5`** · Step 1 `216` · Step 2 `840` · Step 3 `120` · Step 4 `168` · New `1` · Invii storici `3069`

## 3. Step 1 Inviati Oggi (35)
| # | Slug | Azienda | Città | Email | LCP | Tier / Score |
|---|---|---|---|---|---|---|
| 1 | `laportanuova` | Porta Nuova Srl | Torino | `info@laportanuova.it` | 33.5s | TIER_1A (P:89) |
| 2 | `ebeporte` | Ebe porte | Cercenasco | `info@ebeporte.it` | 9s | TIER_1A (P:65) |
| 3 | `serramentidga` | SERRAMENTI DGA SRL Borgata Pini | Torino | `info@serramentidga.it` | 7.3s | TIER_1A (P:60) |
| 4 | `2effeserramenti` | 2Effe srl | Torino | `fornabaio.fr@gmail.com` | 17s | TIER_1A (P:55) |
| 5 | `feasrl` | FEA SRL | Modena | `commerciale@feasrl.eu` | 9.7s | TIER_1B (P:72) |
| 6 | `riobeton` | Frantoio Fondovalle Srl | Marzaglia | `info@riobeton.it` | 12.1s | TIER_1B (P:56) |
| 7 | `bellottisrl` | Bellotti Srl | Parma | `info@bellottisrl.it` | 6.6s | TIER_1B (P:51) |
| 8 | `sielimpianti` | S.I.EL Impianti | Sustinente | `info@sielimpianti.it` | 6s | TIER_1B (P:51) |
| 9 | `intimigen` | Termoidraulica Frignano Calor | Polinago | `info@intimigen.com` | 7.7s | TIER_1B (P:51) |
| 10 | `lidraulicoangelo` | L'Idraulico Angelo di Cimino Angelo | Bologna | `lidraulicoangelo@gmail.com` | 6.6s | TIER_1A (P:50) |
| 11 | `studiotende` | STUDIO TENDE S.R.L. | Torino | `roberto@studiotende.com` | 12.6s | TIER_1A (P:93) |
| 12 | `domuspoint` | Domus Point | Sanremo | `info@domuspoint.it` | 5.3s | TIER_1A (P:68) |
| 13 | `officinearnulfo` | Arnulfo Officine | Dogliani | `info@officinearnulfo.com` | 24.7s | TIER_1A (P:65) |
| 14 | `malacarnetende` | Malacarne Tende | Pietra Ligure | `info@malacarnetende.it` | 13.1s | TIER_1A (P:65) |
| 15 | `ica-net` | Effedue Alluminio | Giaveno | `effedue@ica-net.it` | 5.1s | TIER_1A (P:56) |
| 16 | `regsoluzionienergetiche` | R&G Soluzioni Energetiche Srl | Modena | `claudio.raffaeli@regsoluzionienergetiche.it` | 5.3s | TIER_1B (P:87) |
| 17 | `mattioliassicurazioni` | Mattioli Assicurazioni | Cento | `info@mattioliassicurazioni.it` | 9.9s | TIER_1B (P:68) |
| 18 | `italiana` | Italiana Assicurazioni | Modena | `benvenutinitaliana@italiana.it` | 6.2s | TIER_1B (P:67) |
| 19 | `seilserramenti` | Seil snc. | Narzole | `info@seilserramenti.it` | 13.1s | TIER_1A (P:65) |
| 20 | `ser-metal` | SER METAL di Reveruzzi Luca | Cuneo | `info@ser-metal.it` | 6.3s | TIER_1A (P:60) |
| 21 | `fulcheriserramenti` | Fulcheri Serramenti | Cuneo | `fulcheriserramenticn@gmail.com` | 9.4s | TIER_1A (P:55) |
| 22 | `infissisicurezza` | Infissi&Sicurezza | Cuneo | `serramentimaurizio@gmail.com` | 11s | TIER_1A (P:55) |
| 23 | `minelliservice` | Minelli Service | Sala Bolognese | `info@minelliservice.it` | 21.3s | TIER_1D (P:60) |
| 24 | `hydrotecnique` | Hydro Tecnique | San Giorgio di Piano | `info@hydrotecnique.it` | 13.8s | TIER_1D (P:48) |
| 25 | `idroclimabologna` | IdroClima | Budrio | `info@idroclimabologna.it` | 5.2s | TIER_1D (P:39) |
| 26 | `automationdoors` | Automation Doors | Villanova Mondovì | `info@automationdoors.com` | 13.6s | TIER_1A (P:65) |
| 27 | `serramentitomatis` | Serramenti Tomatis | San Michele Mondovì | `info@serramentitomatis.it` | 8.8s | TIER_1A (P:65) |
| 28 | `bottamobili` | Botta G. e Figli | Sampeyre | `info@bottamobili.it` | 6.9s | TIER_1A (P:60) |
| 29 | `chiusanoserramenti` | CHIUSANO SERRAMENTI SRL | Bra | `info@chiusanoserramenti.com` | 5.3s | TIER_1A (P:56) |
| 30 | `laferraglieria` | La Ferraglieria di Vacchi Daniele | Ponte a Niccheri | `info@laferraglieria.it` | 16.7s | TIER_1A (P:89) |
| 31 | `tappezzeriacappellini` | Cappellini Tappezzeria | Firenze | `info@tappezzeriacappellini.com` | 5.4s | TIER_1A (P:80) |
| 32 | `montaesmonta` | monta e smonta | Scandicci | `montaesmonta@gmail.com` | 16.2s | TIER_1A (P:79) |
| 33 | `tappezzeriabambi` | Tappezzeria Bambi | Sesto Fiorentino | `info@tappezzeriabambi.com` | 8.6s | TIER_1A (P:65) |
| 34 | `comfortville` | Comfortville | Firenze | `comfortville@gmail.com` | 6s | TIER_1A (P:50) |
| 35 | `arredotex` | Arredotex Home | Firenze | `arredotex.home@yahoo.it` | 11.3s | TIER_1C (P:48) |

## 4. Step 2 Inviati Oggi (30)
| # | Slug | Azienda | Email | Tier / Score |
|---|---|---|---|---|
| 1 | `best-transport` | Best Transport | `commerciale@best-transport.it` | TIER_1C (P:88) |
| 2 | `rotterplast` | Rotterplast | `info@rotterplast.com` | TIER_1A (P:84) |
| 3 | `ongaroserramenti` | Officine Ongaro | `info@ongaroserramenti.it` | TIER_1A (P:79) |
| 4 | `europosafagagna` | Europosa | `info@europosafagagna.it` | TIER_1A (P:75) |
| 5 | `elettroreco` | ELETTRORECO S.A.S. DI TAMANINI CORRADO & C. | `federica@elettroreco.it` | TIER_1B (P:74) |
| 6 | `samoautogru` | Sa-Mo | `samo@samoautogru.it` | TIER_1C (P:68) |
| 7 | `unsegnodipace` | Un Segno di Pace Soc. Coop. Sociale Onlus | `unsegno.info@unsegnodipace.it` | TIER_1C (P:64) |
| 8 | `cerchifea` | F.E.A. di Spollero Fabiano | `info@cerchifea.it` | TIER_1A (P:60) |
| 9 | `percasa` | Percasa Serramenti ed Infissi | `info@percasa.com` | TIER_1A (P:60) |
| 10 | `giaiottisrl` | Giaiotti Falegnameria | `info@giaiottisrl.it` | TIER_1A (P:60) |
| 11 | `erretiplast` | Erretiplast | `info@erretiplast.it` | TIER_1A (P:60) |
| 12 | `airservice` | Air Service - Compressori Atlas Copco | `airservice@airservice.it` | TIER_1D (P:59) |
| 13 | `metalstampi` | Metal | `metalstampi@metalstampi.it` | TIER_1D (P:59) |
| 14 | `blmetaldesign` | B.L. Metal Design snc | `info@blmetaldesign.it` | TIER_1A (P:55) |
| 15 | `agenziarena` | Agenzia Arena snc | `info@agenziarena.net` | TIER_1C (P:53) |
| 16 | `master-mec` | Master-Mec | `info@master-mec.com` | TIER_1C (P:53) |
| 17 | `montaldogiorgio` | MONTALDO GIORGIO Srl | `info@montaldogiorgio.it` | TIER_1C (P:53) |
| 18 | `gasperottiivano` | Officine Ivano Gasperotti | `info@gasperottiivano.com` | TIER_1B (P:51) |
| 19 | `alfaserramenti` | Alfa Serramenti | `info@alfaserramenti.it` | TIER_1A (P:51) |
| 20 | `casanovaedelfabbro` | CASANOVA E DEL FABBRO SERRAMENTI IN LEGNO | `snc.casanova@outlook.it` | TIER_1A (P:50) |
| 21 | `atfi` | A.T.F.I. soc.coop.a.r.l. | `info@atfi.it` | TIER_1C (P:48) |
| 22 | `supernastri` | SUPERNASTRI srl | `info@supernastri.it` | TIER_1D (P:46) |
| 23 | `raiplast` | Raiplast S.r.l. | `info@raiplast.it` | TIER_1D (P:46) |
| 24 | `novathermopd` | Novathermo srl. | `info@novathermopd.com` | TIER_1B (P:46) |
| 25 | `tubiriflex` | Tubiriflex Sas | `info@tubiriflex.it` | TIER_1D (P:45) |
| 26 | `venetaguarnizioni` | Veneta Guarnizioni | `info@venetaguarnizioni.com` | TIER_1D (P:45) |
| 27 | `amotech` | Condizionatori Brescia Amotech | `info@amotech.it` | TIER_1B (P:45) |
| 28 | `matteolevidentale` | Studio Dentistico Dott. Levi Matteo | `info@matteolevidentale.it` | OTHER (P:44) |
| 29 | `marchigianainfissi` | Marchigiana Infissi. Via Censi 7 | `marchigianainfissi@libero.it` | TIER_1A (P:44) |
| 30 | `dottnegridentistamilano` | Negri Dott. Alessandro | `info@dottnegridentistamilano.it` | OTHER (P:44) |

## 5. Step 3 Inviati Oggi (12)
`italvetrine`, `infix`, `blindoser`, `timtermoidraulicamagni`, `be-next`, `citrea`, `climatizzazionemilano`, `albaleasing`, `atenergy`, `aaeaaconsulting`, `giannoneecappellini`, `vetreriamartin`

## 6. Step 4 Breakup Inviati Oggi (8)
`radiciserramenti`, `serramenti-isi`, `tigerguarnizioni`, `art-x`, `cbtecnoimpianti`, `euroacqua`, `cotrastrasporti`, `progetto6`

## 7. Avvisi & Anomalie Rilevate (1)
- Step 1 [compressoribmf] (i...@.......it): Can't send mail - all recipients were rejected: 550 5.5.0 <"i..."@.......it> invalid address '"i..."@.......it'
