# Report Giornaliero Outbound - TechPyre Studio (2026-12-16)

- **Finestra esecuzione:** `16/12/2026, 09:08:33` -> `16/12/2026, 09:42:01` (Europe/Rome · ~33 min)
- **Script:** `scripts/daily-outbound-automation.mjs`
- **Policy attiva:** Step 1 `35/g` · Step 2 `30/g` (delay `>= 3g`) · Step 3 `12/g` · Step 4 `8/g` · Jitter `7.5-16.5s`
- **Google Drive CRM:** https://docs.google.com/spreadsheets/d/12rHG46b8sG64BTFQA1gMWNPfBfXBekMD/edit (`synced: true`)
- **Notion CRM:** `synced: false` (NOTION_TOKEN non configurato in .env.local)
- **GitHub & Deploy:** commit selettivo automatico su `origin/main` (solo `src/data/`, `public/leads/`, `TechPyre_Outbound_CRM.xlsx`, `reports/`) + deploy Vercel Production

---

## 1. Triage Inbox Pre-Run (Fase 0 IMAP Read-Only)

- Messaggi ispezionati: **1** (nuovi elaborati: **1**)
- **Nuovi HOT_LEAD rilevati:** **1**
- **Opportunità White-Label Agenzie:** **0**
- **Disiscrizioni -> BLACKLISTED:** 0
- **Bounce permanenti -> INVALID:** 0
- **Ticket bot -> INVALID:** 0

### Azioni Immediate Richieste (Hot Lead / Agenzie)
| Azione | Azienda (Slug) | Mittente | Oggetto |
|---|---|---|---|
| **HOT_LEAD_DETECTED** | F.lli Bruscato Scavi e Demolizioni S.r.l. (`fratellibruscato`) | `fratellibruscato@gmail.com` | Nuovo indirizzo di posta elettronica Re: Alla c.a. Direzione F.lli Bruscato Scavi e Demolizioni S.r.l. - tempi di apertura mobile (7.7s) e qualifica commesse B2B |

---

## 2. Bilancio Invii & Stato Database CRM

| Fase | Inviati Oggi | Target / Disponibili | Mix Nicchie (Tier) |
|---|---:|---|---|
| **Step 1** (Scouting + First Touch) | **35** | target 35 (19 keyword) | `{"TIER_2":4,"TIER_1A":7,"TIER_1B":10,"TIER_1C":8,"TIER_1D":6}` |
| **Step 2** (Follow-Up In-Thread + Demo) | **30** | max 30 (su 134 pronti) | `{"TIER_1A":8,"TIER_1C":13,"TIER_1B":9}` |
| **Step 3** (Value Drop + WhatsApp) | **12** | max 12 (su 726 pronti) | `{"TIER_1A":10,"TIER_1B":1,"TIER_1C":1}` |
| **Step 4** (Breakup) | **8** | max 8 (su 76 pronti) | `{"TIER_1A":7,"TIER_1B":1}` |
| **Totale invii oggi** | **85** | max 85/g | - |

- **Database CRM a fine giornata:** Totale `1356` · **Hot Lead `5`** · Step 1 `209` · Step 2 `806` · Step 3 `112` · Step 4 `152` · New `1` · Invii storici `2899`

## 3. Step 1 Inviati Oggi (35)
| # | Slug | Azienda | Città | Email | LCP | Tier / Score |
|---|---|---|---|---|---|---|
| 1 | `el-platter` | Elektro Platter Rene S.a.s | Renon | `rene@el-platter.it` | 8.2s | TIER_2 (P:34) |
| 2 | `impiantielettricimarchesi` | Marchesi Pietro | Bottanuco | `marchesi.pietro@alice.it` | 7.7s | TIER_2 (P:13) |
| 3 | `devinart` | Devin Art | San Donà di Piave | `info@devinart.it` | 6.2s | TIER_1A (P:60) |
| 4 | `conventoclaudio` | Convento Claudio Officina Fabbrile | Campolongo Maggiore | `info@conventoclaudio.it` | 7s | TIER_1A (P:60) |
| 5 | `costruzionierestauri` | Az Costruzioni | Fontanelle | `info@costruzionierestauri.it` | 11.6s | TIER_1B (P:80) |
| 6 | `andreolasrl` | Elettroindustriale Andreola S.r.l. | Montebelluna | `info@andreolasrl.com` | 19.1s | TIER_1B (P:56) |
| 7 | `idrotermicacosmo` | Idrotermica Cosmo | Vittorio Veneto | `info@idrotermicacosmo.com` | 12.5s | TIER_1B (P:56) |
| 8 | `fllibano` | F.lli Bano | Trebaseleghe | `info@fllibano.com` | 7s | TIER_1B (P:51) |
| 9 | `gfgimpiantielettrici` | G.F.G. Impianti Elettrici | Ponte di Piave | `gfgelettrici@libero.it` | 5.1s | TIER_1B (P:19) |
| 10 | `calcestruzzierbesi` | Calcestruzzi Erbesi | Garbagnate Monastero | `direzione@calcestruzzierbesi.it` | 8s | TIER_1C (P:98) |
| 11 | `amvsrl` | AMV S.r.l. | Desio | `martin.pacheco@amvsrl.it` | 14.6s | TIER_1A (P:65) |
| 12 | `lattoneriavalenza` | VALENZA SIMONE | Novate Milanese | `info@lattoneriavalenza.it` | 9.2s | TIER_1C (P:58) |
| 13 | `casapiuxlam` | CasA Costruzioni in Bioedilizia | Rho | `info@casapiuxlam.it` | 11s | TIER_1C (P:58) |
| 14 | `edilfornituresnc` | Edil Forniture | Rho | `info@edilfornituresnc.it` | 6.3s | TIER_1C (P:53) |
| 15 | `idrocomfort` | Idrocomfort | Venezia | `preventivi@idrocomfort.it` | 12s | TIER_1B (P:72) |
| 16 | `impiantilb` | IMPIANTI TECNOLOGICI DI BARBIRATO LUIGI | Zenson di Piave | `info@impiantilb.com` | 8.1s | TIER_1B (P:56) |
| 17 | `rinaldilab` | Rinaldi Lab | Castel Maggiore | `info@rinaldilab.com` | 10.5s | TIER_1A (P:89) |
| 18 | `giardinieremodena` | Gardening 9010 di Vezzelli Enrico | Modena | `enrico@giardinieremodena.it` | 13.8s | TIER_1D (P:76) |
| 19 | `franzonipiscine` | Franzoni Piscine | Ghedi | `info@franzonipiscine.it` | 11.9s | TIER_1D (P:72) |
| 20 | `lamagica` | La Ma.Gi.Ca. | Offanengo | `lamagica.snc@gmail.com` | 11.4s | TIER_1D (P:62) |
| 21 | `tecnoacquepg` | Tecnoacque Srl | Perugia | `segreteria@tecnoacquepg.it` | 12s | TIER_1B (P:56) |
| 22 | `professionepiscine` | Professione Piscine s.n.c. | Pavia | `info@professionepiscine.com` | 11.6s | TIER_1D (P:48) |
| 23 | `italvasche` | Italvasche | Isola Rizza | `info@italvasche.it` | 6.5s | TIER_1D (P:43) |
| 24 | `progettarespaziverdi` | Progettare spazi verdi | Genova | `progettarespaziverdi@gmail.com` | 5.2s | TIER_1D (P:29) |
| 25 | `topcarsrl` | TOPCAR | Bulciago | `giulia.ripamonti@topcarsrl.com` | 19s | TIER_1C (P:98) |
| 26 | `meb1919` | Montorfano & Beretta spa | Lecco | `melania@meb1919.eu` | 14.2s | TIER_1C (P:82) |
| 27 | `tecnocarrelli` | Tecnocarrelli S.r.l. | Vaprio d'Adda | `tecnocarrelli@tecnocarrelli.com` | 28.5s | TIER_1C (P:74) |
| 28 | `bmtermoidraulica` | BM Termoidraulica | Casier | `biemmetv@libero.it` | 12.9s | TIER_1B (P:28) |
| 29 | `endaservice` | Enda | Santorso | `service@endaservice.com` | 11.1s | TIER_2 (P:58) |
| 30 | `interlinea-venezia` | Interlinea | Marcon | `info@interlinea-venezia.it` | 7.6s | TIER_1C (P:53) |
| 31 | `gestionigrafiche` | Gestioni Grafiche Stocchiero s.r.l. | Vicenza | `digital@gestionigrafiche.it` | 8.9s | TIER_2 (P:42) |
| 32 | `selvavetri` | Vetreria Selva | Gaglianico | `selvavetri@selvavetri.it` | 12.6s | TIER_1A (P:81) |
| 33 | `corbaneseimpianti` | Corbanese Impianti S.r.l. | San Vendemiano | `info@corbaneseimpianti.it` | 7.1s | TIER_1B (P:51) |
| 34 | `aromaditessuto` | Aroma di Tessuto | Torino | `antonella.natu@gmail.com` | 7.7s | TIER_1A (P:78) |
| 35 | `eclissetende` | Eclisse Tende | Torino | `info@eclissetende.net` | 11.4s | TIER_1A (P:65) |

## 4. Step 2 Inviati Oggi (30)
| # | Slug | Azienda | Email | Tier / Score |
|---|---|---|---|---|
| 1 | `casainout` | Casa in & Out | `info@casainout.it` | TIER_1A (P:57) |
| 2 | `elettrodierre` | Elettrodierre di Dimauro Roberto | `info@elettrodierre.it` | TIER_1C (P:56) |
| 3 | `ansaloni` | Ansaloni Contenitori | `alcide@ansaloni.com` | TIER_1C (P:56) |
| 4 | `cami2` | CAMI2 S.R.L. | `info@cami2.it` | TIER_1C (P:56) |
| 5 | `giolo` | Autotrasporti Giolo Idamer SNC | `info@giolo.it` | TIER_1C (P:56) |
| 6 | `crcricambi` | C.R.C. - CENTRO RICAMBI CARRELLI - S.R.L. | `crc@crcricambi.com` | TIER_1C (P:56) |
| 7 | `pulimarca` | Pulimarca | `info@pulimarca.it` | TIER_1A (P:56) |
| 8 | `vegaserramenti` | Vega Serramenti Srl | `info@vegaserramenti.it` | TIER_1A (P:55) |
| 9 | `tecnoimpiantifvg` | Tecno Impianti | `info@tecnoimpiantifvg.it` | TIER_1B (P:55) |
| 10 | `loscofrigoassistance` | Losco Frigoassistance S.r.l. | `info@loscofrigoassistance.it` | TIER_1B (P:55) |
| 11 | `gimaservicegroup` | Gima Service S.r.l. | `info@gimaservicegroup.it` | TIER_1C (P:55) |
| 12 | `rivalore` | Rivalore Srl | `rivalore.srl@gmail.com` | TIER_1A (P:54) |
| 13 | `idroclimacalleri` | IDROCLIMA sas di Calleri Franco & C. | `info@idroclimacalleri.it` | TIER_1B (P:54) |
| 14 | `idraulica-service` | P.IVA 02064890045 | `info@idraulica-service.it` | TIER_1B (P:54) |
| 15 | `campeotto` | Campeotto | `info@campeotto.it` | TIER_1C (P:54) |
| 16 | `vetreriaseveri` | Vetreria Severi | `info@vetreriaseveri.it` | TIER_1C (P:54) |
| 17 | `vetreriaiva` | vetreria iva s.r.l. | `info@vetreriaiva.com` | TIER_1C (P:54) |
| 18 | `emmeduemurano` | Vetreria Artistica Emmedue Murano | `info@emmeduemurano.it` | TIER_1C (P:54) |
| 19 | `ama-rent` | Ama Rent | `smarchese@ama-rent.com` | TIER_1C (P:54) |
| 20 | `revisascensori` | R.Ev.I.S. Ascensori | `info@revisascensori.com` | TIER_1C (P:54) |
| 21 | `codebo` | Codebo' Spa | `info@codebo.it` | TIER_1C (P:54) |
| 22 | `newcalorsrl` | Newcalor S.r.l. - Riscaldamento | `info@newcalorsrl.it` | TIER_1B (P:53) |
| 23 | `idrosanitaria` | Idrosanitaria Piave S.p.A. | `info@idrosanitaria.net` | TIER_1B (P:53) |
| 24 | `climainn` | Clima Inn | `info@climainn.it` | TIER_1B (P:53) |
| 25 | `pagliaroserramenti` | Serramenti e Cancelli di Roberto Pagliaro | `pagliaroserramenti@gmail.com` | TIER_1A (P:52) |
| 26 | `falegnameriaossari` | testi | `falegnameriaossari@gmail.com` | TIER_1A (P:52) |
| 27 | `atidainese` | A.T.I. DAINESE DI DAINESE ROBERTO | `richieste@atidainese.com` | TIER_1A (P:52) |
| 28 | `ipsnet` | MONITORATO S.R.L. | `cangini@ipsnet.it` | TIER_1A (P:52) |
| 29 | `arenaimpianti` | ARENA IMPIANTI DI ARENA NICOLA | `ufficio@arenaimpianti.it` | TIER_1B (P:52) |
| 30 | `prm-elettrotecnica` | P.R.M. Elettrotecnica S.r.l. | `info@prm-elettrotecnica.it` | TIER_1B (P:52) |

## 5. Step 3 Inviati Oggi (12)
`pavansistemi`, `astec`, `cosemainfissi`, `tecnombra`, `intergroupitalia`, `mntecnica`, `desderiserramenti`, `centrosicurezzacracchiolo`, `20km`, `stival-ottorino`, `ci-serramenti`, `gbcserramenti`

## 6. Step 4 Breakup Inviati Oggi (8)
`emmecisistemisrl`, `bassanoautomazioni`, `easygateautomazioni`, `granziera`, `rienergia`, `furnaritendaggi`, `metroarredo`, `sealinfissi`

## 7. Avvisi & Anomalie Rilevate
- Nessuna anomalia rilevata durante l'esecuzione.
