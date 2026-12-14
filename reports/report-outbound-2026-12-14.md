# Report Giornaliero Outbound - TechPyre Studio (2026-12-14)

- **Finestra esecuzione:** `14/12/2026, 09:01:00` -> `14/12/2026, 09:33:17` (Europe/Rome · ~32 min)
- **Script:** `scripts/daily-outbound-automation.mjs`
- **Policy attiva:** Step 1 `35/g` · Step 2 `30/g` (delay `>= 3g`) · Step 3 `12/g` · Step 4 `8/g` · Jitter `7.5-16.5s`
- **Google Drive CRM:** https://docs.google.com/spreadsheets/d/12rHG46b8sG64BTFQA1gMWNPfBfXBekMD/edit (`synced: true`)
- **Notion CRM:** `synced: false` (NOTION_TOKEN non configurato in .env.local)
- **GitHub & Deploy:** commit selettivo automatico su `origin/main` (solo `src/data/`, `public/leads/`, `TechPyre_Outbound_CRM.xlsx`, `reports/`) + deploy Vercel Production

---

## 1. Triage Inbox Pre-Run (Fase 0 IMAP Read-Only)

- Messaggi ispezionati: **1** (nuovi elaborati: **1**)
- **Nuovi HOT_LEAD rilevati:** **0**
- **Opportunità White-Label Agenzie:** **0**
- **Disiscrizioni -> BLACKLISTED:** 0
- **Bounce permanenti -> INVALID:** 1
- **Ticket bot -> INVALID:** 0

---

## 2. Bilancio Invii & Stato Database CRM

| Fase | Inviati Oggi | Target / Disponibili | Mix Nicchie (Tier) |
|---|---:|---|---|
| **Step 1** (Scouting + First Touch) | **35** | target 35 (13 keyword) | `{"TIER_1C":9,"TIER_1B":8,"TIER_1A":11,"TIER_1D":7}` |
| **Step 2** (Follow-Up In-Thread + Demo) | **30** | max 30 (su 160 pronti) | `{"TIER_1A":20,"TIER_1D":2,"TIER_1C":8}` |
| **Step 3** (Value Drop + WhatsApp) | **12** | max 12 (su 692 pronti) | `{"TIER_1A":1,"TIER_1B":9,"TIER_1C":1,"OTHER":1}` |
| **Step 4** (Breakup) | **8** | max 8 (su 64 pronti) | `{"TIER_1A":4,"TIER_1C":1,"TIER_1B":1,"OTHER":1,"TIER_1D":1}` |
| **Totale invii oggi** | **85** | max 85/g | - |

- **Database CRM a fine giornata:** Totale `1285` · **Hot Lead `4`** · Step 1 `203` · Step 2 `770` · Step 3 `104` · Step 4 `136` · New `0` · Invii storici `2729`

## 3. Step 1 Inviati Oggi (35)
| # | Slug | Azienda | Città | Email | LCP | Tier / Score |
|---|---|---|---|---|---|---|
| 1 | `restyle` | RESTYLE SRL | Venezia | `info@restyle.srl` | 5.5s | TIER_1C (P:49) |
| 2 | `novathermopd` | Novathermo srl. | Padova | `info@novathermopd.com` | 7.7s | TIER_1B (P:51) |
| 3 | `ingreensrls` | InGreen SrlS | Legnaro | `ingreen.srls@gmail.com` | 5.2s | TIER_1B (P:37) |
| 4 | `best-transport` | Best Transport | Cassina Rizzardi | `commerciale@best-transport.it` | 6.6s | TIER_1C (P:93) |
| 5 | `unsegnodipace` | Un Segno di Pace Soc. Coop. Sociale Onlus | Marostica | `unsegno.info@unsegnodipace.it` | 6.6s | TIER_1C (P:69) |
| 6 | `agenziarena` | Agenzia Arena snc | Milano | `info@agenziarena.net` | 14.7s | TIER_1C (P:58) |
| 7 | `master-mec` | Master-Mec | San Daniele del Friuli | `info@master-mec.com` | 10.6s | TIER_1C (P:58) |
| 8 | `rondanatrasporti` | Rondana Trasporti | Asigliano Vercellese | `rondanatrasporti@gmail.com` | 7.7s | TIER_1C (P:43) |
| 9 | `blmetaldesign` | B.L. Metal Design snc | Martignacco | `info@blmetaldesign.it` | 7.7s | TIER_1A (P:60) |
| 10 | `casanovaedelfabbro` | CASANOVA E DEL FABBRO SERRAMENTI IN LEGNO | Cercivento | `snc.casanova@outlook.it` | 10.6s | TIER_1A (P:55) |
| 11 | `finottigroup` | Ital Green Power | Affi | `beatrice.sferi@finottigroup.it` | 10.3s | TIER_1B (P:96) |
| 12 | `elettroreco` | ELETTRORECO S.A.S. DI TAMANINI CORRADO & C. | Aldeno | `federica@elettroreco.it` | 7.5s | TIER_1B (P:79) |
| 13 | `gasperottiivano` | Officine Ivano Gasperotti | Rovereto | `info@gasperottiivano.com` | 16.8s | TIER_1B (P:56) |
| 14 | `bertaiolaimpianti` | Bertaiola Impianti | Valeggio sul Mincio | `info@bertaiolaimpianti.com` | 5.3s | TIER_1B (P:47) |
| 15 | `rotterplast` | Rotterplast | Udine | `info@rotterplast.com` | 11.5s | TIER_1A (P:89) |
| 16 | `airservice` | Air Service - Compressori Atlas Copco | Brescia | `airservice@airservice.it` | 12.1s | TIER_1D (P:64) |
| 17 | `metalstampi` | Metal | Sabbio Chiese | `metalstampi@metalstampi.it` | 14.6s | TIER_1D (P:64) |
| 18 | `gallibattista` | Galli Battista s.r.l. | Rodengo Saiano | `macchine-edili@gallibattista.com` | 15.2s | TIER_1D (P:48) |
| 19 | `gsaguarnizioni` | GSA srls | Castegnato | `info@gsaguarnizioni.it` | 14.1s | TIER_1D (P:48) |
| 20 | `teknofiniture` | TEKNOFINITURE srl | Finiletti | `info@teknofiniture.com` | 13.6s | TIER_1D (P:48) |
| 21 | `tecnofersrl` | Tecnofer | Pontevico | `info@tecnofersrl.it` | 10.8s | TIER_1D (P:48) |
| 22 | `facariacompressa` | Fac Aria Compressa S.r.l. | Travagliato | `info@facariacompressa.it` | 5.2s | TIER_1D (P:39) |
| 23 | `ongaroserramenti` | Officine Ongaro | Montereale Valcellina | `info@ongaroserramenti.it` | 6s | TIER_1A (P:84) |
| 24 | `europosafagagna` | Europosa | Fagagna | `info@europosafagagna.it` | 5.1s | TIER_1A (P:80) |
| 25 | `cerchifea` | F.E.A. di Spollero Fabiano | Remanzacco | `info@cerchifea.it` | 21.7s | TIER_1A (P:65) |
| 26 | `percasa` | Percasa Serramenti ed Infissi | Tricesimo | `info@percasa.com` | 12.4s | TIER_1A (P:65) |
| 27 | `giaiottisrl` | Giaiotti Falegnameria | Attimis | `info@giaiottisrl.it` | 16s | TIER_1A (P:65) |
| 28 | `alfaserramenti` | Alfa Serramenti | Codroipo | `info@alfaserramenti.it` | 5.1s | TIER_1A (P:56) |
| 29 | `serramentidipierro` | Serramenti di Pierro | Monfalcone | `serramentidipierro@inwind.it` | 5.1s | TIER_1A (P:28) |
| 30 | `samoautogru` | Sa-Mo | Arzignano | `samo@samoautogru.it` | 5.5s | TIER_1C (P:73) |
| 31 | `montaldogiorgio` | MONTALDO GIORGIO Srl | Mondovì | `info@montaldogiorgio.it` | 11.2s | TIER_1C (P:58) |
| 32 | `atfi` | A.T.F.I. soc.coop.a.r.l. | Imola | `info@atfi.it` | 7.1s | TIER_1C (P:53) |
| 33 | `erretiplast` | Erretiplast | Cassago Brianza | `info@erretiplast.it` | 11.8s | TIER_1A (P:65) |
| 34 | `edilgarda` | EdilGarda | Castelnuovo del Garda | `info@edilgarda.it` | 15.9s | TIER_1B (P:68) |
| 35 | `amiternumedilizia` | AMITERNUM EDILIZIA S.R.L. | Pizzoli | `amiternumedilizia@gmail.com` | 10.2s | TIER_1B (P:46) |

## 4. Step 2 Inviati Oggi (30)
| # | Slug | Azienda | Email | Tier / Score |
|---|---|---|---|---|
| 1 | `armorporteblindate` | ARMOR PORTE BLINDATE SRL | `stefano@armorporteblindate.com` | TIER_1A (P:104) |
| 2 | `viptende` | Vip Tende - Tende da Sole e Coperture | `viptende@viptende.it` | TIER_1A (P:100) |
| 3 | `serramentigregory` | SERRAMENTI GREGORY | `info@serramentigregory.com` | TIER_1A (P:85) |
| 4 | `portastore` | CRP SNC DI FACCIOLI EMANUELE & C | `info@portastore.it` | TIER_1A (P:85) |
| 5 | `bonazzitende` | La Tenda - F.lli Bonazzi S.n.c. | `info@bonazzitende.it` | TIER_1A (P:85) |
| 6 | `falegnameriemoderne` | Falegnamerie Moderne | `info@falegnameriemoderne.com` | TIER_1A (P:84) |
| 7 | `masinafranco` | Masina Franco | `info@masinafranco.it` | TIER_1A (P:80) |
| 8 | `mo-pro` | Mopro Studio di Progettazione | `marco.montorsi@mo-pro.it` | TIER_1D (P:79) |
| 9 | `tecnocrane` | Tecno Crane | `info@tecnocrane.it` | TIER_1C (P:78) |
| 10 | `tvmrent` | TVM RENT S.R.L. | `info@tvmrent.it` | TIER_1C (P:77) |
| 11 | `puntotende` | Puntotende | `info@puntotende.it` | TIER_1A (P:76) |
| 12 | `marchesinsnc` | Falegnameria Marchesin | `info@marchesinsnc.com` | TIER_1A (P:73) |
| 13 | `gasparini-spa` | GASPARINI S.p.A. | `info@gasparini-spa.com` | TIER_1C (P:72) |
| 14 | `carrellibm` | CARRELLI BM SRL | `commerciale@carrellibm.com` | TIER_1C (P:70) |
| 15 | `franchettidanilo` | Franchetti & Olma | `franchettidanilo33@gmail.com` | TIER_1A (P:69) |
| 16 | `interventinfune` | Interventi in Fune | `info@interventinfune.it` | TIER_1C (P:67) |
| 17 | `iol` | Italiaonline | `g.cataldi@iol.it` | TIER_1D (P:67) |
| 18 | `marzocchini` | Marzocchini | `commerciale@marzocchini.it` | TIER_1C (P:66) |
| 19 | `tbnoleggio` | T.B. Noleggio Srl | `noleggio@tbnoleggio.it` | TIER_1C (P:66) |
| 20 | `miozzocarrellielevatori` | Miozzo | `commerciale@miozzocarrellielevatori.it` | TIER_1C (P:64) |
| 21 | `piaiserramenti` | Piai Giuseppe - Tende da Sole e Serramenti | `piai.giuseppe@gmail.com` | TIER_1A (P:63) |
| 22 | `posatime` | Posatime | `info@posatime.it` | TIER_1A (P:62) |
| 23 | `finex` | Finex S.r.l. | `assist@finex.it` | TIER_1A (P:62) |
| 24 | `biasioloserramenti` | BIASIOLO SERRAMENTI S.R.L. | `info@biasioloserramenti.it` | TIER_1A (P:61) |
| 25 | `megamultiassistance` | Mega Multiassistance srl | `info@megamultiassistance.it` | TIER_1A (P:61) |
| 26 | `cislumina` | Centro Infissi Security | `info@cislumina.com` | TIER_1A (P:61) |
| 27 | `falegnameriabarco` | Falegnameria Barco snc | `info@falegnameriabarco.it` | TIER_1A (P:61) |
| 28 | `charmeserramenti` | Charme | `info@charmeserramenti.it` | TIER_1A (P:61) |
| 29 | `spaziopalin` | LA TENDA SRL | `info@spaziopalin.it` | TIER_1A (P:61) |
| 30 | `nstende` | Non Solo Tende Srls | `info@nstende.com` | TIER_1A (P:61) |

## 5. Step 3 Inviati Oggi (12)
`carminati1894`, `camincorchia`, `mektra`, `eco-soluzioni`, `valvoleindustrialiamis`, `climaconvenienza`, `bonatisrl`, `itmcaloreclimaenergia`, `checaldaia`, `aeolusappliances`, `tetto360`, `vzimpianti`

## 6. Step 4 Breakup Inviati Oggi (8)
`italinfissi`, `realeinfissi`, `infissimobili`, `coopservice`, `impresind`, `szinfissi`, `plastitaliaspa`, `nuovaalpica`

## 7. Avvisi & Anomalie Rilevate
- Nessuna anomalia rilevata durante l'esecuzione.
