# Report Giornaliero Outbound - TechPyre Studio (2026-12-11)

- **Finestra esecuzione:** `11/12/2026, 09:00:24` -> `11/12/2026, 09:54:32` (Europe/Rome · ~54 min)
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
| **Step 1** (Scouting + First Touch) | **35** | target 35 (24 keyword) | `{"TIER_1A":13,"TIER_1C":10,"TIER_1B":7,"TIER_2":1,"TIER_1D":4}` |
| **Step 2** (Follow-Up In-Thread + Demo) | **30** | max 30 (su 108 pronti) | `{"TIER_1A":13,"TIER_1C":2,"TIER_1B":9,"TIER_1D":4,"OTHER":2}` |
| **Step 3** (Value Drop + WhatsApp) | **12** | max 12 (su 612 pronti) | `{"TIER_1A":6,"TIER_1C":1,"TIER_1B":5}` |
| **Step 4** (Breakup) | **8** | max 8 (su 48 pronti) | `{"TIER_1B":1,"OTHER":2,"TIER_2":5}` |
| **Totale invii oggi** | **85** | max 85/g | - |

- **Database CRM a fine giornata:** Totale `1250` · **Hot Lead `4`** · Step 1 `199` · Step 2 `752` · Step 3 `100` · Step 4 `128` · New `0` · Invii storici `2644`

## 3. Step 1 Inviati Oggi (35)
| # | Slug | Azienda | Città | Email | LCP | Tier / Score |
|---|---|---|---|---|---|---|
| 1 | `atidainese` | A.T.I. DAINESE DI DAINESE ROBERTO | Ponso | `richieste@atidainese.com` | 5.5s | TIER_1A (P:48) |
| 2 | `isoedilsrl` | Isoedil | Casale sul Sile | `info@isoedilsrl.it` | 7.5s | TIER_1A (P:84) |
| 3 | `edilplastix` | Edilplastix Serramenti Padova | Padova | `edilplastix@gmail.com` | 5.2s | TIER_1A (P:70) |
| 4 | `serramentidesign` | Serramenti Design | Santa Maria di Sala | `serramentidesign@libero.it` | 13.5s | TIER_1A (P:49) |
| 5 | `strazzarino` | Giulio Strazzarino | Neive | `patrizia@strazzarino.it` | 27.6s | TIER_1C (P:86) |
| 6 | `edilevetro` | EdileVetro | Torino | `edilevetro@edilevetro.it` | 24.7s | TIER_1C (P:74) |
| 7 | `campeotto` | Campeotto | Torino | `info@campeotto.it` | 24.7s | TIER_1C (P:58) |
| 8 | `vetreriaseveri` | Vetreria Severi | Pittini | `info@vetreriaseveri.it` | 11.1s | TIER_1C (P:58) |
| 9 | `vetreriaiva` | vetreria iva s.r.l. | Padova | `info@vetreriaiva.com` | 15.6s | TIER_1C (P:58) |
| 10 | `emmeduemurano` | Vetreria Artistica Emmedue Murano | Murano | `info@emmeduemurano.it` | 9.5s | TIER_1C (P:58) |
| 11 | `metalsistempiemonte` | Metalsistem Piemonte | Trofarello | `info@metalsistempiemonte.com` | 7.5s | TIER_1C (P:53) |
| 12 | `smpiave` | SERRAMENTI METALLICI PIAVE srl | San Polo di Piave | `info@smpiave.it` | 9s | TIER_1A (P:65) |
| 13 | `silvelox` | Silvelox Group SpA Up&Up | Treviso | `info@silvelox.it` | 11.8s | TIER_1A (P:65) |
| 14 | `paludetto` | FALEGNAMERIA ARTIGIANA PALUDETTO srl | Jesolo | `info@paludetto.it` | 19.1s | TIER_1A (P:89) |
| 15 | `cadorincarpenterie` | Cadorin Carpenterie srl | Volpago del Montello | `info@cadorincarpenterie.it` | 11.7s | TIER_1A (P:65) |
| 16 | `pulimarca` | Pulimarca | Preganziol | `info@pulimarca.it` | 6.8s | TIER_1A (P:60) |
| 17 | `frigorvenezia` | Frigor | Zelarino | `frigorsnc@gmail.com` | 11s | TIER_1B (P:46) |
| 18 | `ama-rent` | Ama Rent | Carini | `smarchese@ama-rent.com` | 8.1s | TIER_1C (P:58) |
| 19 | `ipsnet` | MONITORATO S.R.L. | Grugliasco | `cangini@ipsnet.it` | 5.6s | TIER_1A (P:56) |
| 20 | `grandin` | GestionaleAuto.com S.r.l. | Ponderano | `info@grandin.it` | 10.2s | TIER_1B (P:80) |
| 21 | `benvenuto` | Benvenuto Mastri Vetrai | Treviso | `comm@benvenuto.it` | 17.6s | TIER_1A (P:65) |
| 22 | `servicebintek` | Service Bintek | Piscina | `marco.busca@servicebintek.it` | 7.3s | TIER_1B (P:91) |
| 23 | `sector-security` | Sector Security | Torino | `hello@sector-security.it` | 5.8s | TIER_2 (P:33) |
| 24 | `cibinoutdoorproject` | Cibin Protezioni Solari | San Donà di Piave | `info@cibinoutdoorproject.com` | 13.2s | TIER_1A (P:65) |
| 25 | `revisascensori` | R.Ev.I.S. Ascensori | Torino | `info@revisascensori.com` | 8.6s | TIER_1C (P:58) |
| 26 | `codebo` | Codebo' Spa | Torino | `info@codebo.it` | 8.8s | TIER_1C (P:58) |
| 27 | `bebmontaggi` | B&B Montaggi S.r.l. | Pieve di Soligo | `info@bebmontaggi.it` | 15.6s | TIER_1A (P:65) |
| 28 | `arenaimpianti` | ARENA IMPIANTI DI ARENA NICOLA | Travagliato | `ufficio@arenaimpianti.it` | 11.9s | TIER_1B (P:56) |
| 29 | `prm-elettrotecnica` | P.R.M. Elettrotecnica S.r.l. | Marone | `info@prm-elettrotecnica.it` | 24.9s | TIER_1B (P:56) |
| 30 | `amotech` | Condizionatori Brescia Amotech | Brescia | `info@amotech.it` | 5.6s | TIER_1B (P:47) |
| 31 | `crimpiantielettrici` | by Cr Impianti di Costa Valter Sas | Lumezzane | `crimpianti@virgilio.it` | 6.9s | TIER_1B (P:23) |
| 32 | `biesseclean` | Biesseclean Srl | Conegliano | `simone@biesseclean.it` | 6.2s | TIER_1D (P:95) |
| 33 | `ideal-casa` | Ideal Casa | Quarto d'Altino | `info@ideal-casa.it` | 8.9s | TIER_1D (P:48) |
| 34 | `supernastri` | SUPERNASTRI srl | Spresiano | `info@supernastri.it` | 11s | TIER_1D (P:48) |
| 35 | `raiplast` | Raiplast S.r.l. | San Polo di Piave | `info@raiplast.it` | 15.6s | TIER_1D (P:48) |

## 4. Step 2 Inviati Oggi (30)
| # | Slug | Azienda | Email | Tier / Score |
|---|---|---|---|---|
| 1 | `pavansistemi` | pavansistemi | `commerciale@pavansistemi.it` | TIER_1A (P:100) |
| 2 | `tecnombra` | Angels Srl | `info@tecnombra.com` | TIER_1A (P:84) |
| 3 | `difra` | Difra | `info@difra.it` | TIER_1C (P:77) |
| 4 | `vetreriagalbusera` | F.lli Galbusera | `vetreria@vetreriagalbusera.com` | TIER_1A (P:76) |
| 5 | `moliser` | Moliser | `preventivi@moliser.it` | TIER_1A (P:76) |
| 6 | `raelettrosistemisrl` | Raelettrosistemi | `raelettrosistemi@gmail.com` | TIER_1B (P:65) |
| 7 | `casapiucomo` | Casapiù | `info@casapiucomo.it` | TIER_1A (P:60) |
| 8 | `tappezzeriarinnova` | Exélixi srl | `info@tappezzeriarinnova.it` | TIER_1A (P:60) |
| 9 | `coferall` | Coferall | `info@coferall.it` | TIER_1A (P:60) |
| 10 | `alfainox` | Alfa Inox | `info@alfainox.it` | TIER_1A (P:60) |
| 11 | `cos-metal` | Cos.Metal srl | `info@cos-metal.eu` | TIER_1A (P:60) |
| 12 | `zprestauroinfissi` | LUCIDATURA ZANCANELLA PAMELA | `info@zprestauroinfissi.it` | TIER_1A (P:60) |
| 13 | `adriatica-macchine` | ADRIATICA COMMERCIALE MACCHINE Srl | `commerciale@adriatica-macchine.com` | TIER_1D (P:59) |
| 14 | `ferutal` | Ferutal - Utensileria | `ferutal@ferutal.it` | TIER_1D (P:59) |
| 15 | `tecnoserramentivr` | Tecnoserramenti | `info@tecnoserramentivr.it` | TIER_1A (P:55) |
| 16 | `comarlift` | Comar Lift dal 1983 di Corsale | `info@comarlift.it` | TIER_1C (P:53) |
| 17 | `mcelettronicashop` | MCelettronica | `info@mcelettronicashop.it` | TIER_1B (P:51) |
| 18 | `impresapedron` | Pedron Impresa Edile Artigiana | `info@impresapedron.com` | TIER_1B (P:51) |
| 19 | `innovasol` | Innovasol s.r.l. | `info@innovasol.it` | TIER_1B (P:51) |
| 20 | `mmgrigliati` | M.M. srl a socio unico | `info@mmgrigliati.it` | TIER_1A (P:51) |
| 21 | `cardascio` | Cardascio - Climatec Five | `info@cardascio.com` | TIER_1B (P:51) |
| 22 | `studiomedicospecialistico2gma` | Studio Medico Specialistico 2 G.M.A | `info@studiomedicospecialistico2gma.it` | OTHER (P:47) |
| 23 | `dcclinic` | DC Clinic | `info@dcclinic.it` | OTHER (P:47) |
| 24 | `ageallianz` | Allianz - Agente Valenza Mauro | `correggio1@ageallianz.it` | TIER_1B (P:47) |
| 25 | `bertoniimpianti` | Bertoni Termoidraulica | `faenza@bertoniimpianti.it` | TIER_1B (P:47) |
| 26 | `fratifta` | FTA Frati Trattamento acque | `info@fratifta.it` | TIER_1D (P:47) |
| 27 | `piccininiserrande` | Luigi Piccinini | `piccininiserrande.bg@gmail.com` | TIER_1A (P:46) |
| 28 | `cionialessio` | Cioni Alessio | `info@cionialessio.it` | TIER_1B (P:46) |
| 29 | `elettrosystemragusa` | Elettrosystem | `alessia.i@elettrosystemragusa.it` | TIER_1B (P:46) |
| 30 | `itfisolamenti` | ITF Isolamenti | `itfisolamenti@gmail.com` | TIER_1D (P:45) |

## 5. Step 3 Inviati Oggi (12)
`furnaritendaggi`, `metroarredo`, `sealinfissi`, `dimensioneserramenti`, `infissitalia`, `officinadelcarrello`, `cifapm`, `siebrescia`, `nuovisistemienergetici`, `anfratech`, `mielepiu`, `red-srl`

## 6. Step 4 Breakup Inviati Oggi (8)
`ecosystempadova`, `check-solution`, `tecnologicbrescia`, `campetella`, `icel`, `forel-brescia`, `gitiessecarpenteriesrl`, `limaplastics`

## 7. Avvisi & Anomalie Rilevate
- Nessuna anomalia rilevata durante l'esecuzione.
