# Report Giornaliero Outbound - TechPyre Studio (2026-12-03)

- **Finestra esecuzione:** `03/12/2026, 09:14:48` -> `03/12/2026, 12:01:51` (Europe/Rome · ~167 min)
- **Script:** `scripts/daily-outbound-automation.mjs`
- **Policy attiva:** Step 1 `35/g` · Step 2 `30/g` (delay `>= 3g`) · Step 3 `12/g` · Step 4 `8/g` · Jitter `7.5-16.5s`
- **Google Drive CRM:** https://docs.google.com/spreadsheets/d/12rHG46b8sG64BTFQA1gMWNPfBfXBekMD/edit (`synced: false`)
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
| **HOT_LEAD_DETECTED** | Vicini & C. (`viciniporte`) | `info@viciniporte.it` | Alla c.a. Direzione Vicini & C. - lentezza da smartphone (15.7s) e filtro richieste preventivo |

---

## 2. Bilancio Invii & Stato Database CRM

| Fase | Inviati Oggi | Target / Disponibili | Mix Nicchie (Tier) |
|---|---:|---|---|
| **Step 1** (Scouting + First Touch) | **35** | target 35 (15 keyword) | `{"TIER_1B":7,"TIER_1D":2,"TIER_1A":19,"TIER_1C":4,"OTHER":1,"TIER_2":2}` |
| **Step 2** (Follow-Up In-Thread + Demo) | **30** | max 30 (su 125 pronti) | `{"TIER_1B":5,"TIER_1A":19,"OTHER":4,"TIER_1C":1,"TIER_2":1}` |
| **Step 3** (Value Drop + WhatsApp) | **12** | max 12 (su 533 pronti) | `{"TIER_1B":1,"TIER_2":2,"TIER_1D":1,"OTHER":2,"TIER_1A":5,"TIER_1C":1}` |
| **Step 4** (Breakup) | **8** | max 8 (su 35 pronti) | `{"TIER_1A":5,"OTHER":1,"TIER_1B":2}` |
| **Totale invii oggi** | **85** | max 85/g | - |

- **Database CRM a fine giornata:** Totale `1097` · **Hot Lead `3`** · Step 1 `200` · Step 2 `662` · Step 3 `80` · Step 4 `89` · New `0` · Invii storici `2241`

## 3. Step 1 Inviati Oggi (35)
| # | Slug | Azienda | Città | Email | LCP | Tier / Score |
|---|---|---|---|---|---|---|
| 1 | `termoidraulicafc` | Termoidraulica Fc | Reggio nell'Emilia | `info@termoidraulicafc.it` | 13.6s | TIER_1B (P:48) |
| 2 | `fratifta` | FTA Frati Trattamento acque | Gualtieri | `info@fratifta.it` | 11.4s | TIER_1D (P:40) |
| 3 | `vetreriamartin` | Vetreria Mar-Tin | Castenedolo | `info@vetreriamartin.com` | 5.6s | TIER_1A (P:80) |
| 4 | `careddu` | Careddu Group S.r.l. | Capriano del Colle | `info@careddu.org` | 6.9s | TIER_1A (P:72) |
| 5 | `gilberti` | Gilberti & Gilberti Sas | Concesio | `info@gilberti.org` | 7.2s | TIER_1A (P:60) |
| 6 | `mpstapparelle` | M.P.S. Tapparelle | Gavardo | `mpstapparelle@libero.it` | 5.3s | TIER_1A (P:28) |
| 7 | `idraulicanannelli` | Idraulica Nannelli | Firenze | `info@idraulicanannelli.it` | 34.1s | TIER_1B (P:68) |
| 8 | `autorimessaboccaccio` | Autorimessa Boccaccio | Firenze | `trefolonipaolo@gmail.com` | 6.4s | TIER_1B (P:65) |
| 9 | `cionialessio` | Cioni Alessio | Firenze | `info@cionialessio.it` | 5.5s | TIER_1B (P:47) |
| 10 | `bap` | BAP SRL | Brescia | `info@bap.it` | 5.1s | TIER_1A (P:80) |
| 11 | `bpsbellicini` | BELLICINI PORTE SERRAMENTI | Esine | `commerciale@bpsbellicini.it` | 5.2s | TIER_1A (P:72) |
| 12 | `ininfissi` | IN Infissi snc | Calcinatello | `info@ininfissi.it` | 11.9s | TIER_1A (P:65) |
| 13 | `sandriniserrande` | Sandrini Serrande S.r.l. | Piancogno | `info@sandriniserrande.it` | 16.5s | TIER_1A (P:65) |
| 14 | `becchettibal` | Becchetti Angelo Bal | Lumezzane | `info@becchettibal.com` | 12.2s | TIER_1A (P:65) |
| 15 | `seradserramenti` | Serad Serramenti | Collebeato | `info@seradserramenti.it` | 19.2s | TIER_1A (P:65) |
| 16 | `baitanserramenti` | Baitan Serramenti | Rodengo Saiano | `info@baitanserramenti.com` | 5.1s | TIER_1A (P:56) |
| 17 | `subitoserramenti` | subito serramenti di Galli Alessandro | Brescia | `subitoserramentibrescia@gmail.com` | 13s | TIER_1A (P:55) |
| 18 | `gfegroup` | Gfe Group Srl | Peschiera Borromeo | `info@gfegroup.it` | 7.6s | TIER_1C (P:77) |
| 19 | `auroratraslochi` | Aurora Traslochi | Milano | `info@auroratraslochi.it` | 8.7s | TIER_1C (P:58) |
| 20 | `blindoser` | Blindo - Ser | Rodengo Saiano | `commerciale@blindoser.it` | 9.2s | TIER_1A (P:81) |
| 21 | `realservice24` | Real Service 24 Group | Brescia | `info@realservice24.com` | 6.3s | TIER_1A (P:60) |
| 22 | `erregi-impianti` | Erregi Impianti | Ospitaletto | `info@erregi-impianti.com` | 5.5s | TIER_1A (P:56) |
| 23 | `borman` | Borman | Settimo Milanese | `vendite@borman.it` | 30.8s | TIER_1D (P:88) |
| 24 | `martinellifalegnameria` | Falegnameria Martinelli | Novaledo | `falmartinelli@alice.it` | 5.8s | OTHER (P:-7) |
| 25 | `foreverything` | Foreverything | Milano | `info@foreverything.eu` | 45.8s | TIER_1C (P:82) |
| 26 | `italvetrine` | Italvetrine | Seregno | `info@italvetrine.com` | 9.2s | TIER_1C (P:82) |
| 27 | `showroomtorriero` | Showroom Torriero Srl | Roccasecca Stazione | `info@showroomtorriero.it` | 5.3s | TIER_1A (P:68) |
| 28 | `bianchizanzariere` | Bianchi Zanzariere | Pavone del Mella | `info@bianchizanzariere.it` | 16.2s | TIER_1A (P:65) |
| 29 | `serramentiserall` | Serall | Pontedassio | `serallimperia@gmail.com` | 8.3s | TIER_1A (P:55) |
| 30 | `eco-soluzioni` | Eco Soluzioni | Fucecchio | `info@eco-soluzioni.com` | 9.5s | TIER_1B (P:92) |
| 31 | `gmcfotovoltaico` | Gmc Srl Copyright | San Giovanni Valdarno | `preventivi@gmcfotovoltaico.com` | 14.9s | TIER_1B (P:72) |
| 32 | `cegelettronica` | CEG ELETTRONICA INDUSTRIALE | Bibbiena | `chiaracanaccini@cegelettronica.com` | 11.1s | TIER_1B (P:56) |
| 33 | `blindoserramentifirenze` | Blindo Serramenti | Firenze | `blindo.serramenti.fi@gmail.com` | 12.1s | TIER_1A (P:55) |
| 34 | `simpelweb` | Simpel Impianti Elettrici | Torrile | `simpel@simpelweb.it` | 7.5s | TIER_2 (P:53) |
| 35 | `lincotek` | Lincotek Equipment S.p.A. | Solignano | `group@lincotek.com` | 17.7s | TIER_2 (P:42) |

## 4. Step 2 Inviati Oggi (30)
| # | Slug | Azienda | Email | Tier / Score |
|---|---|---|---|---|
| 1 | `bontempiimpianti` | Bontempi Impianti S.r.l. | `info@bontempiimpianti.it` | TIER_1B (P:67) |
| 2 | `meccanicabruciatori` | MECCANICA BRUCIATORI SRL | `info@meccanicabruciatori.com` | TIER_1B (P:67) |
| 3 | `globalinfissisalerno` | Global Infissi | `info@globalinfissisalerno.it` | TIER_1A (P:66) |
| 4 | `metaldium` | METALDIUM SRL | `info@metaldium.it` | TIER_1A (P:66) |
| 5 | `centrotendadiricciolini` | Centro Tenda di Ricciolini | `info@centrotendadiricciolini.it` | TIER_1A (P:66) |
| 6 | `simostef` | simostef s.n.c. di Baldassari Simone & C. | `info@simostef.it` | TIER_1A (P:66) |
| 7 | `qbmonza` | Q.B. Monza | `quantobasta@qbmonza.it` | TIER_1A (P:66) |
| 8 | `dalflex` | Dalflex | `info@dalflex.it` | TIER_1A (P:65) |
| 9 | `serramentizumerle` | Serramenti Zumerle | `info@zumerleserramenti.it` | TIER_1A (P:65) |
| 10 | `falegnameriamurer` | S. Murer Falegnameria | `shop@falegnameriamurer.it` | TIER_1A (P:65) |
| 11 | `openserramenti` | Open - Infissi e Serramenti | `info@openserramenti.com` | TIER_1A (P:65) |
| 12 | `ateliertonini` | Tonini | `info@ateliertonini.it` | TIER_1A (P:64) |
| 13 | `studioventuri` | Studio Dentistico Venturi | `info@studioventuri.net` | OTHER (P:63) |
| 14 | `studiourigo` | All Rights Reserved | `info@studiourigo.com` | OTHER (P:63) |
| 15 | `bagliettoserramenti` | Baglietto Serramenti dal 1961 | `info@bagliettoserramenti.it` | TIER_1A (P:62) |
| 16 | `windostore` | Windò srl | `info@windostore.it` | TIER_1A (P:62) |
| 17 | `lineasolepotito` | Linea Sole Potito s.r.l. | `info@lineasolepotito.it` | TIER_1A (P:61) |
| 18 | `tappezzeriacasain` | ARLATI ALESSANDRA | `info@tappezzeriacasain.com` | TIER_1A (P:61) |
| 19 | `br1infissi` | Br 1 Infissi | `info@br1infissi.it` | TIER_1A (P:60) |
| 20 | `italiainfissi` | Italia Infissi | `info@italiainfissi.com` | TIER_1A (P:60) |
| 21 | `dierrepulizie` | Dierre Pulizie | `diego@dierrepulizie.com` | OTHER (P:59) |
| 22 | `bonadiman-serramenti` | Bonadiman Serramenti | `info@bonadiman-serramenti.it` | TIER_1A (P:59) |
| 23 | `securmax` | Securmax Chiavi Serrature e Radiocomandi | `info@securmax.it` | TIER_1A (P:59) |
| 24 | `mhs` | MHS Material Handling Solutions S.r.l. | `info@mhs.srl` | TIER_1C (P:58) |
| 25 | `caminox` | Caminox | `caminox@caminox.it` | TIER_2 (P:58) |
| 26 | `mydentalfamily` | My Dental Family | `clinica@mydentalfamily.it` | OTHER (P:58) |
| 27 | `airaghimpianti` | Airaghi Impianti AC Srl | `info@airaghimpianti.it` | TIER_1B (P:56) |
| 28 | `condimax` | Condimax | `info@condimax.it` | TIER_1B (P:56) |
| 29 | `rcsclima` | R.C.S. Clima S.r.l. | `info@rcsclima.com` | TIER_1B (P:56) |
| 30 | `bmiserramenti` | Bmi | `info@bmiserramenti.it` | TIER_1A (P:56) |

## 5. Step 3 Inviati Oggi (12)
`corradiniclimatizzatori`, `intechsrl`, `baap`, `lumaimpianti`, `se-al`, `stoccofratelli`, `minoautomation`, `fataserramenti`, `finestreitalianeroma`, `iscomformazione`, `artigiana`, `rispostaserramenti`

## 6. Step 4 Breakup Inviati Oggi (8)
`dimensione-web`, `mvpcostruzioni`, `scafiparma`, `casa-living`, `odontosalute`, `artediabitare`, `ristrutturarepro`, `ediliziapoint`

## 7. Avvisi & Anomalie Rilevate
- Nessuna anomalia rilevata durante l'esecuzione.
