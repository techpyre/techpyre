# Report Giornaliero Outbound - TechPyre Studio (2026-12-07)

- **Finestra esecuzione:** `07/12/2026, 15:27:11` -> `07/12/2026, 15:58:53` (Europe/Rome · ~32 min)
- **Script:** `scripts/daily-outbound-automation.mjs`
- **Policy attiva:** Step 1 `35/g` · Step 2 `30/g` (delay `>= 3g`) · Step 3 `12/g` · Step 4 `8/g` · Jitter `7.5-16.5s`
- **Google Drive CRM:** https://docs.google.com/spreadsheets/d/12rHG46b8sG64BTFQA1gMWNPfBfXBekMD/edit (`synced: false`)
- **Notion CRM:** `synced: false` (NOTION_TOKEN non configurato in .env.local)
- **GitHub & Deploy:** commit selettivo automatico su `origin/main` (solo `src/data/`, `public/leads/`, `TechPyre_Outbound_CRM.xlsx`, `reports/`) + deploy Vercel Production

---

## 1. Triage Inbox Pre-Run (Fase 0 IMAP Read-Only)

- Messaggi ispezionati: **2** (nuovi elaborati: **2**)
- **Nuovi HOT_LEAD rilevati:** **0**
- **Opportunità White-Label Agenzie:** **0**
- **Disiscrizioni -> BLACKLISTED:** 0
- **Bounce permanenti -> INVALID:** 2
- **Ticket bot -> INVALID:** 0

---

## 2. Bilancio Invii & Stato Database CRM

| Fase | Inviati Oggi | Target / Disponibili | Mix Nicchie (Tier) |
|---|---:|---|---|
| **Step 1** (Scouting + First Touch) | **35** | target 35 (14 keyword) | `{"TIER_1A":12,"TIER_1B":7,"TIER_1C":4,"OTHER":4,"TIER_1D":8}` |
| **Step 2** (Follow-Up In-Thread + Demo) | **30** | max 30 (su 194 pronti) | `{"TIER_1A":12,"TIER_1B":7,"TIER_1C":5,"TIER_1D":1,"OTHER":4,"TIER_2":1}` |
| **Step 3** (Value Drop + WhatsApp) | **12** | max 12 (su 660 pronti) | `{"TIER_1A":8,"TIER_1C":1,"OTHER":1,"TIER_1D":2}` |
| **Step 4** (Breakup) | **8** | max 8 (su 68 pronti) | `{"TIER_1C":5,"TIER_1D":3}` |
| **Totale invii oggi** | **85** | max 85/g | - |

- **Database CRM a fine giornata:** Totale `1133` · **Hot Lead `3`** · Step 1 `203` · Step 2 `680` · Step 3 `84` · Step 4 `97` · New `1` · Invii storici `2326`

## 3. Step 1 Inviati Oggi (35)
| # | Slug | Azienda | Città | Email | LCP | Tier / Score |
|---|---|---|---|---|---|---|
| 1 | `vetreriagalbusera` | F.lli Galbusera | Rovellasca | `vetreria@vetreriagalbusera.com` | 8.9s | TIER_1A (P:81) |
| 2 | `casapiucomo` | Casapiù | Gaggino | `info@casapiucomo.it` | 8s | TIER_1A (P:65) |
| 3 | `tappezzeriarinnova` | Exélixi srl | Verona | `info@tappezzeriarinnova.it` | 12.3s | TIER_1A (P:65) |
| 4 | `raelettrosistemisrl` | Raelettrosistemi | Aci Castello | `raelettrosistemi@gmail.com` | 14.1s | TIER_1B (P:70) |
| 5 | `comarlift` | Comar Lift dal 1983 di Corsale | Palermo | `info@comarlift.it` | 12.6s | TIER_1C (P:58) |
| 6 | `mcelettronicashop` | MCelettronica | Donnalucata | `info@mcelettronicashop.it` | 14s | TIER_1B (P:56) |
| 7 | `impresapedron` | Pedron Impresa Edile Artigiana | Padova | `info@impresapedron.com` | 8.1s | TIER_1B (P:56) |
| 8 | `difra` | Difra | Caselle Lurani | `info@difra.it` | 9.8s | TIER_1C (P:82) |
| 9 | `impresadipuliziedoctorlux` | Doctor Lux | San Nicolò a Trebbia | `doctorluxdimesuracaalberto@gmail.com` | 12.1s | TIER_1C (P:48) |
| 10 | `koristyle` | Impresa di Pulizie Koristyle | Linarolo | `koristyle@koristyle.it` | 5.1s | OTHER (P:37) |
| 11 | `coopmultiservice` | Multiservice Pulizie E Sanificazioni | Cremona | `info@coopmultiservice.it` | 24.8s | OTHER (P:30) |
| 12 | `impresadipuliziarahma` | Impresa Di Pulizie Rahma | Case Furia | `rahma.nemmaoui.71@gmail.com` | 5s | OTHER (P:11) |
| 13 | `coferall` | Coferall | Gonzaga | `info@coferall.it` | 11.9s | TIER_1A (P:65) |
| 14 | `alfainox` | Alfa Inox | San Cesario sul Panaro | `info@alfainox.it` | 8.9s | TIER_1A (P:65) |
| 15 | `innovasol` | Innovasol s.r.l. | Acireale | `info@innovasol.it` | 9.6s | TIER_1B (P:56) |
| 16 | `elettrosystemragusa` | Elettrosystem | Ragusa | `alessia.i@elettrosystemragusa.it` | 6.7s | TIER_1B (P:51) |
| 17 | `elit-srl` | EL.IT SRL | Ragusa | `elpuntoit@gmail.com` | 12.8s | TIER_1B (P:46) |
| 18 | `moliser` | Moliser | Gavardo | `preventivi@moliser.it` | 9.8s | TIER_1A (P:81) |
| 19 | `cos-metal` | Cos.Metal srl | Altavilla Vicentina | `info@cos-metal.eu` | 11.6s | TIER_1A (P:65) |
| 20 | `tecnoserramentivr` | Tecnoserramenti | Grezzana | `info@tecnoserramentivr.it` | 6.3s | TIER_1A (P:60) |
| 21 | `zepi` | Zepi Tecnologie | Tregnago | `info@zepi.it` | 6.3s | OTHER (P:25) |
| 22 | `adriatica-macchine` | ADRIATICA COMMERCIALE MACCHINE Srl | Due Carrare | `commerciale@adriatica-macchine.com` | 8.7s | TIER_1D (P:64) |
| 23 | `ferutal` | Ferutal - Utensileria | Montecchio Maggiore | `ferutal@ferutal.it` | 26.8s | TIER_1D (P:64) |
| 24 | `gimatec` | GIMATEC srl | Schio | `gimatec@gimatec.com` | 10.3s | TIER_1D (P:64) |
| 25 | `alconpress` | AL.CON.PRESS. S.r.l. con unico socio | Brendola | `tecnico@alconpress.it` | 19.7s | TIER_1D (P:48) |
| 26 | `tecnostampi` | Tecnostampi | Monteviale | `info@tecnostampi.net` | 12.2s | TIER_1D (P:48) |
| 27 | `bz-srl` | B.Z. Srl. | Villaga | `ufficiotecnico@bz-srl.it` | 10.8s | TIER_1D (P:48) |
| 28 | `tubiriflex` | Tubiriflex Sas | Isola Vicentina | `info@tubiriflex.it` | 7.3s | TIER_1D (P:43) |
| 29 | `venetaguarnizioni` | Veneta Guarnizioni | Bigolino | `info@venetaguarnizioni.com` | 7.6s | TIER_1D (P:43) |
| 30 | `grunoleggio` | Razza Noleggi | Castel San Giovanni | `info@grunoleggio.net` | 5.8s | TIER_1C (P:49) |
| 31 | `pavansistemi` | pavansistemi | Casier | `commerciale@pavansistemi.it` | 21s | TIER_1A (P:105) |
| 32 | `mmgrigliati` | M.M. srl a socio unico | Udine | `info@mmgrigliati.it` | 5.5s | TIER_1A (P:56) |
| 33 | `cardascio` | Cardascio - Climatec Five | Rutigliano | `info@cardascio.com` | 15.9s | TIER_1B (P:56) |
| 34 | `tecnombra` | Angels Srl | Pozzo | `info@tecnombra.com` | 9.8s | TIER_1A (P:89) |
| 35 | `zprestauroinfissi` | LUCIDATURA ZANCANELLA PAMELA | Concamarise | `info@zprestauroinfissi.it` | 8.9s | TIER_1A (P:65) |

## 4. Step 2 Inviati Oggi (30)
| # | Slug | Azienda | Email | Tier / Score |
|---|---|---|---|---|
| 1 | `carminati1894` | Carminati Serramenti Srl | `m.rajab@carminati1894.com` | TIER_1A (P:114) |
| 2 | `camincorchia` | Camin & Corchia | `stefania.ajolfi@camincorchia.it` | TIER_1B (P:93) |
| 3 | `mektra` | C.A.I. | `luca.dalberto@mektra.it` | TIER_1C (P:90) |
| 4 | `metaltarghe` | Metaltarghe | `metaltarghe@metaltarghe.it` | TIER_1C (P:88) |
| 5 | `eco-soluzioni` | Eco Soluzioni | `info@eco-soluzioni.com` | TIER_1B (P:88) |
| 6 | `nicolifalegnameria` | Falegnameria Bergamasca Nicoli S.n.c. | `info@nicolifalegnameria.com` | TIER_1A (P:86) |
| 7 | `progettorinnovo` | Progetto Rinnovo S.r.l. | `info@progettorinnovo.it` | TIER_1A (P:86) |
| 8 | `borman` | Borman | `vendite@borman.it` | TIER_1D (P:84) |
| 9 | `ascensoriservizimecherini` | Ascensori Servizi Mecherini | `info@ascensoriservizimecherini.it` | TIER_1A (P:81) |
| 10 | `foreverything` | Foreverything | `info@foreverything.eu` | TIER_1C (P:78) |
| 11 | `italvetrine` | Italvetrine | `info@italvetrine.com` | TIER_1C (P:78) |
| 12 | `aaeaaconsulting` | AA e AA Consulting | `amministrazione@aaeaaconsulting.it` | TIER_1B (P:77) |
| 13 | `giannoneecappellini` | Giannone e Cappellini | `info@giannoneecappellini.it` | TIER_1B (P:77) |
| 14 | `blindoser` | Blindo - Ser | `commerciale@blindoser.it` | TIER_1A (P:77) |
| 15 | `vetreriamartin` | Vetreria Mar-Tin | `info@vetreriamartin.com` | TIER_1A (P:76) |
| 16 | `bap` | BAP SRL | `info@bap.it` | TIER_1A (P:76) |
| 17 | `gfegroup` | Gfe Group Srl | `info@gfegroup.it` | TIER_1C (P:73) |
| 18 | `giomoporteefinestre` | Giomo | `giomosrl@hotmail.it` | TIER_1A (P:71) |
| 19 | `falegnameriatubiana` | tutti i diritti riservati | `info@falegnameriatubiana.it` | TIER_1A (P:69) |
| 20 | `serpellonimanutenzioni` | SERPELLONI MANUTENZIONI SRL | `info@serpellonimanutenzioni.it` | OTHER (P:69) |
| 21 | `tezzaimpianti` | Tezza Impianti Elettrici | `tezzaimpianti@tezzaimpianti.it` | TIER_1B (P:69) |
| 22 | `asisa-care` | ASISA Dental. Clinica Asisa Milano Srl | `info@asisa-care.com` | OTHER (P:68) |
| 23 | `maliz` | Maliz | `e.sommaruga@maliz.it` | OTHER (P:68) |
| 24 | `careddu` | Careddu Group S.r.l. | `info@careddu.org` | TIER_1A (P:68) |
| 25 | `gmcfotovoltaico` | Gmc Srl Copyright | `preventivi@gmcfotovoltaico.com` | TIER_1B (P:68) |
| 26 | `studiofutura` | Centro Radiodiagnostico | `info.cirie@studiofutura.com` | OTHER (P:65) |
| 27 | `lordnes` | Lordnes S.r.l. | `info@lordnes.com` | TIER_2 (P:65) |
| 28 | `polentoteca` | Polentoteca | `infochalet@polentoteca.com` | TIER_1A (P:64) |
| 29 | `idraulicanannelli` | Idraulica Nannelli | `info@idraulicanannelli.it` | TIER_1B (P:64) |
| 30 | `showroomtorriero` | Showroom Torriero Srl | `info@showroomtorriero.it` | TIER_1A (P:64) |

## 5. Step 3 Inviati Oggi (12)
`italinfissi`, `realeinfissi`, `coopservice`, `infissimobili`, `sikurhome`, `lacasadelserramento`, `bortolettoserramenti`, `menolli`, `plastitaliaspa`, `prosystemitalia`, `dfserramentisrl`, `nuovaalpica`

## 6. Step 4 Breakup Inviati Oggi (8)
`maslogistics`, `adriaticaimpianti`, `emme-italia`, `ekotec`, `consar`, `progettolavoro`, `baier-michels`, `reggianiscaffalature`

## 7. Avvisi & Anomalie Rilevate
- Nessuna anomalia rilevata durante l'esecuzione.
