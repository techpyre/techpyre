# Report Giornaliero Outbound - TechPyre Studio (2026-12-09)

- **Finestra esecuzione:** `09/12/2026, 09:00:24` -> `09/12/2026, 09:34:44` (Europe/Rome · ~34 min)
- **Script:** `scripts/daily-outbound-automation.mjs`
- **Policy attiva:** Step 1 `35/g` · Step 2 `30/g` (delay `>= 3g`) · Step 3 `12/g` · Step 4 `8/g` · Jitter `7.5-16.5s`
- **Google Drive CRM:** https://docs.google.com/spreadsheets/d/12rHG46b8sG64BTFQA1gMWNPfBfXBekMD/edit (`synced: true`)
- **Notion CRM:** `synced: false` (NOTION_TOKEN non configurato in .env.local)
- **GitHub & Deploy:** commit selettivo automatico su `origin/main` (solo `src/data/`, `public/leads/`, `TechPyre_Outbound_CRM.xlsx`, `reports/`) + deploy Vercel Production

---

## 1. Triage Inbox Pre-Run (Fase 0 IMAP Read-Only)

- Messaggi ispezionati: **2** (nuovi elaborati: **2**)
- **Nuovi HOT_LEAD rilevati:** **0**
- **Opportunità White-Label Agenzie:** **0**
- **Disiscrizioni -> BLACKLISTED:** 0
- **Bounce permanenti -> INVALID:** 1
- **Ticket bot -> INVALID:** 0

---

## 2. Bilancio Invii & Stato Database CRM

| Fase | Inviati Oggi | Target / Disponibili | Mix Nicchie (Tier) |
|---|---:|---|---|
| **Step 1** (Scouting + First Touch) | **35** | target 35 (11 keyword) | `{"TIER_1A":19,"TIER_1B":3,"TIER_1C":9,"TIER_1D":4}` |
| **Step 2** (Follow-Up In-Thread + Demo) | **30** | max 30 (su 134 pronti) | `{"OTHER":5,"TIER_1A":11,"TIER_1B":8,"TIER_2":1,"TIER_1C":5}` |
| **Step 3** (Value Drop + WhatsApp) | **12** | max 12 (su 636 pronti) | `{"TIER_1A":2,"TIER_1D":1,"TIER_1B":1,"OTHER":4,"TIER_1C":4}` |
| **Step 4** (Breakup) | **8** | max 8 (su 64 pronti) | `{"TIER_1D":1,"TIER_1A":2,"TIER_1C":1,"TIER_2":2,"TIER_1B":1,"OTHER":1}` |
| **Totale invii oggi** | **85** | max 85/g | - |

- **Database CRM a fine giornata:** Totale `1180` · **Hot Lead `4`** · Step 1 `189` · Step 2 `716` · Step 3 `92` · Step 4 `112` · New `0` · Invii storici `2474`

## 3. Step 1 Inviati Oggi (35)
| # | Slug | Azienda | Città | Email | LCP | Tier / Score |
|---|---|---|---|---|---|---|
| 1 | `biasioloserramenti` | BIASIOLO SERRAMENTI S.R.L. | Vicenza | `info@biasioloserramenti.it` | 8s | TIER_1A (P:65) |
| 2 | `megamultiassistance` | Mega Multiassistance srl | Altavilla Vicentina | `info@megamultiassistance.it` | 12.3s | TIER_1A (P:65) |
| 3 | `lem-tendecolori` | Lem - tende e colori | Longare | `info@lem-tendecolori.it` | 6.3s | TIER_1A (P:60) |
| 4 | `serramentigregory` | SERRAMENTI GREGORY | Montecchio Maggiore | `info@serramentigregory.com` | 19.7s | TIER_1A (P:89) |
| 5 | `serramentidesignvr` | X-T9 | Vicenza | `info@serramentidesignvr.com` | 7s | TIER_1A (P:60) |
| 6 | `recimpiantifossano` | R. & C. s.n.c. Impianti | Fossano | `info@recimpiantifossano.com` | 7.2s | TIER_1A (P:60) |
| 7 | `idroclimacalleri` | IDROCLIMA sas di Calleri Franco & C. | Villanova Mondovì | `info@idroclimacalleri.it` | 8.6s | TIER_1B (P:56) |
| 8 | `marchesinsnc` | Falegnameria Marchesin | Sandrigo | `info@marchesinsnc.com` | 16.2s | TIER_1A (P:77) |
| 9 | `cislumina` | Centro Infissi Security | Sandrigo | `info@cislumina.com` | 19s | TIER_1A (P:65) |
| 10 | `falegnameriabarco` | Falegnameria Barco snc | San Pietro in Gu | `info@falegnameriabarco.it` | 9.8s | TIER_1A (P:65) |
| 11 | `charmeserramenti` | Charme | Arzignano | `info@charmeserramenti.it` | 41.1s | TIER_1A (P:65) |
| 12 | `zordanserramenti` | Zordan Serramenti | Valdagno | `info@zordanserramenti.it` | 7s | TIER_1A (P:60) |
| 13 | `armorporteblindate` | ARMOR PORTE BLINDATE SRL | Oppeano | `stefano@armorporteblindate.com` | 5.3s | TIER_1A (P:108) |
| 14 | `masinafranco` | Masina Franco | Ferrara | `info@masinafranco.it` | 7.2s | TIER_1A (P:84) |
| 15 | `elettrodierre` | Elettrodierre di Dimauro Roberto | Mattarello | `info@elettrodierre.it` | 11s | TIER_1C (P:58) |
| 16 | `ansaloni` | Ansaloni Contenitori | Pegognaga | `alcide@ansaloni.com` | 19.4s | TIER_1C (P:58) |
| 17 | `cami2` | CAMI2 S.R.L. | Padova | `info@cami2.it` | 10.1s | TIER_1C (P:58) |
| 18 | `piaiserramenti` | Piai Giuseppe - Tende da Sole e Serramenti | Chiuppano | `piai.giuseppe@gmail.com` | 13.1s | TIER_1A (P:67) |
| 19 | `spaziopalin` | LA TENDA SRL | Nanto | `info@spaziopalin.it` | 9.7s | TIER_1A (P:65) |
| 20 | `idraulica-service` | P.IVA 02064890045 | Bra | `info@idraulica-service.it` | 14.6s | TIER_1B (P:56) |
| 21 | `filippiimpianti` | Filippi Impianti di Filippi Andrea | Bra | `info@filippiimpianti.it` | 6.4s | TIER_1B (P:51) |
| 22 | `portastore` | CRP SNC DI FACCIOLI EMANUELE & C | Torri di Quartesolo | `info@portastore.it` | 15.3s | TIER_1A (P:89) |
| 23 | `bonazzitende` | La Tenda - F.lli Bonazzi S.n.c. | San Bonifacio | `info@bonazzitende.it` | 24.6s | TIER_1A (P:89) |
| 24 | `puntotende` | Puntotende | Schio | `info@puntotende.it` | 5.6s | TIER_1A (P:80) |
| 25 | `nstende` | Non Solo Tende Srls | Monselice | `info@nstende.com` | 20.9s | TIER_1A (P:65) |
| 26 | `mo-pro` | Mopro Studio di Progettazione | Fiorano Modenese | `marco.montorsi@mo-pro.it` | 6s | TIER_1D (P:83) |
| 27 | `iol` | Italiaonline | Ferentino | `g.cataldi@iol.it` | 6s | TIER_1D (P:71) |
| 28 | `studioursopanizzon` | Studio Urso Panizzon | Torri di Quartesolo | `studio@studioursopanizzon.it` | 15.3s | TIER_1D (P:60) |
| 29 | `studiotreamministrazioni` | STUDIO TRE S.A.S. DI SOSSO MARCO & C. | Torino | `segreteria@studiotreamministrazioni.it` | 10.1s | TIER_1D (P:48) |
| 30 | `tecnocrane` | Tecno Crane | Campodarsego | `info@tecnocrane.it` | 24.3s | TIER_1C (P:82) |
| 31 | `carrellibm` | CARRELLI BM SRL | Montebello Vicentino | `commerciale@carrellibm.com` | 8.1s | TIER_1C (P:74) |
| 32 | `giolo` | Autotrasporti Giolo Idamer SNC | Saonara | `info@giolo.it` | 9.5s | TIER_1C (P:58) |
| 33 | `crcricambi` | C.R.C. - CENTRO RICAMBI CARRELLI - S.R.L. | Torino | `crc@crcricambi.com` | 15.3s | TIER_1C (P:58) |
| 34 | `gpmcarrelli` | Gpm Tregi | Limbiate | `info@gpmcarrelli.it` | 6.2s | TIER_1C (P:53) |
| 35 | `gerbaudocarrelli` | Gerbaudo Carrelli Elevatori | Fossano | `gerbaudoec@libero.it` | 12.4s | TIER_1C (P:30) |

## 4. Step 2 Inviati Oggi (30)
| # | Slug | Azienda | Email | Tier / Score |
|---|---|---|---|---|
| 1 | `thefacehub` | The Face Hub | `info@thefacehub.it` | OTHER (P:58) |
| 2 | `mvserramenti` | MV Serramenti | `info@mvserramenti.it` | TIER_1A (P:58) |
| 3 | `didumassimo` | Didu Porte & Finestre | `diduportefinestre@gmail.com` | TIER_1A (P:57) |
| 4 | `rigomarmi` | RIGO MARMI S.r.l. | `info@rigomarmi.it` | OTHER (P:57) |
| 5 | `immobiliarebaratti` | Immobiliare Baratti | `suzzara@immobiliarebaratti.it` | OTHER (P:57) |
| 6 | `gilberti` | Gilberti & Gilberti Sas | `info@gilberti.org` | TIER_1A (P:57) |
| 7 | `realservice24` | Real Service 24 Group | `info@realservice24.com` | TIER_1A (P:57) |
| 8 | `puntodichiusura` | Tutti i diritti riservati | `puntodichiusura@gmail.com` | TIER_1A (P:56) |
| 9 | `falegnameriacaponifailli` | Falegnameria Artigiana | `falegnameriacaponifailli@gmail.com` | TIER_1A (P:56) |
| 10 | `ilmagodellacasa` | Il Mago della Casa | `ilmagodellacasa@gmail.com` | TIER_1A (P:56) |
| 11 | `bscorporate` | Business Solutions Corporate | `info@bscorporate.it` | TIER_1B (P:56) |
| 12 | `csvr` | CSVr Srl. | `info@csvr.it` | TIER_1B (P:56) |
| 13 | `etsun` | Etsun | `info@etsun.it` | TIER_1B (P:56) |
| 14 | `riparazionecasa` | Riparazione Casa | `info@riparazionecasa.it` | TIER_2 (P:56) |
| 15 | `neulift` | Elevators | `elevators@neulift.com` | TIER_1C (P:56) |
| 16 | `ferrolift` | Tutti i diritti sono riservati | `info@ferrolift.com` | TIER_1C (P:56) |
| 17 | `smma-ascensori` | S.M.M.A. Manutenzione Montaggio Ascensori | `smma@smma-ascensori.it` | TIER_1C (P:56) |
| 18 | `lift2000` | Lift 2000 GmbH | `info@lift2000.net` | TIER_1C (P:56) |
| 19 | `globo2000` | GLOBO 2000 srl | `preventivo@globo2000.it` | TIER_1B (P:55) |
| 20 | `impiantimisigoj` | Misigoj Massimo Impianti Elettrici | `info@impiantimisigoj.it` | TIER_1B (P:55) |
| 21 | `oliverisrl` | Oliveri Srl | `info@oliverisrl.it` | TIER_1A (P:55) |
| 22 | `edilforniturepn` | Edilforniture | `info@edilforniturepn.it` | TIER_1A (P:55) |
| 23 | `auroratraslochi` | Aurora Traslochi | `info@auroratraslochi.it` | TIER_1C (P:55) |
| 24 | `antoniniduea` | DUE A SRL | `web@antoniniduea.com` | OTHER (P:54) |
| 25 | `tognicoperture` | Togni Coperture | `info@tognicoperture.com` | TIER_1A (P:54) |
| 26 | `bettoniserramenti` | Bettoni Giovanni & C. s.n.c. | `info@bettoniserramenti.it` | TIER_1A (P:54) |
| 27 | `assistenzaenergyservice` | Energy Service | `info@assistenzaenergyservice.it` | TIER_1B (P:54) |
| 28 | `blusystemimpianti` | BLU SYSTEM IMPIANTI DI CALLETTI MARIA | `info@blusystemimpianti.it` | TIER_1B (P:54) |
| 29 | `ristrutturaerinnova` | Ristrutture e Rinnova | `info@ristrutturaerinnova.com` | TIER_1B (P:54) |
| 30 | `emmetreinox` | Emmetre | `commerciale@emmetreinox.it` | OTHER (P:53) |

## 5. Step 3 Inviati Oggi (12)
`serramenti-isi`, `perinifinestre`, `tigerguarnizioni`, `sistemifotovoltaici`, `cotrastrasporti`, `progetto6`, `newstamp`, `officinaborghi`, `rossettinoleggi`, `lanzitrasporti`, `coomunia`, `kormed`

## 6. Step 4 Breakup Inviati Oggi (8)
`baap`, `se-al`, `stoccofratelli`, `intechsrl`, `corradiniclimatizzatori`, `lumaimpianti`, `minoautomation`, `fataserramenti`

## 7. Avvisi & Anomalie Rilevate
- Nessuna anomalia rilevata durante l'esecuzione.
