# Report Giornaliero Outbound - TechPyre Studio (2026-12-02)

- **Finestra esecuzione:** `02/12/2026, 09:19:57` -> `02/12/2026, 10:01:52` (Europe/Rome · ~42 min)
- **Script:** `scripts/daily-outbound-automation.mjs`
- **Policy attiva:** Step 1 `35/g` · Step 2 `30/g` (delay `>= 3g`) · Step 3 `12/g` · Step 4 `8/g` · Jitter `7.5-16.5s`
- **Google Drive CRM:** https://docs.google.com/spreadsheets/d/12rHG46b8sG64BTFQA1gMWNPfBfXBekMD/edit (`synced: false`)
- **Notion CRM:** `synced: false` (NOTION_TOKEN non configurato in .env.local)
- **GitHub & Deploy:** commit selettivo automatico su `origin/main` (solo `src/data/`, `public/leads/`, `TechPyre_Outbound_CRM.xlsx`, `reports/`) + deploy Vercel Production

---

## 1. Triage Inbox Pre-Run (Fase 0 IMAP Read-Only)

- Messaggi ispezionati: **40** (nuovi elaborati: **5**)
- **Nuovi HOT_LEAD rilevati:** **0**
- **Opportunità White-Label Agenzie:** **0**
- **Disiscrizioni -> BLACKLISTED:** 0
- **Bounce permanenti -> INVALID:** 1
- **Ticket bot -> INVALID:** 0

---

## 2. Bilancio Invii & Stato Database CRM

| Fase | Inviati Oggi | Target / Disponibili | Mix Nicchie (Tier) |
|---|---:|---|---|
| **Step 1** (Scouting + First Touch) | **35** | target 35 (9 keyword) | `{"OTHER":1,"TIER_1A":15,"TIER_1B":12,"TIER_1C":6,"TIER_1D":1}` |
| **Step 2** (Follow-Up In-Thread + Demo) | **30** | max 30 (su 155 pronti) | `{"TIER_1A":17,"TIER_1B":11,"TIER_1D":1,"OTHER":1}` |
| **Step 3** (Value Drop + WhatsApp) | **12** | max 12 (su 545 pronti) | `{"TIER_1C":5,"TIER_2":1,"TIER_1A":2,"TIER_1D":3,"TIER_1B":1}` |
| **Step 4** (Breakup) | **8** | max 8 (su 43 pronti) | `{"TIER_1B":1,"OTHER":1,"TIER_1A":6}` |
| **Totale invii oggi** | **85** | max 85/g | - |

- **Database CRM a fine giornata:** Totale `1064` · **Hot Lead `2`** · Step 1 `196` · Step 2 `644` · Step 3 `76` · Step 4 `81` · New `2` · Invii storici `2156`

## 3. Step 1 Inviati Oggi (35)
| # | Slug | Azienda | Città | Email | LCP | Tier / Score |
|---|---|---|---|---|---|---|
| 1 | `dentistacornagodario` | Vedadent Cornago Dott. Dario | Almè | `vedadentsrl@gmail.com` | 9s | OTHER (P:24) |
| 2 | `nicolifalegnameria` | Falegnameria Bergamasca Nicoli S.n.c. | Torre de' Roveri | `info@nicolifalegnameria.com` | 12.5s | TIER_1A (P:89) |
| 3 | `serramentisavoldelli` | Serramenti Savoldelli S.r.l. | Gianico | `info@serramentisavoldelli.com` | 9.5s | TIER_1A (P:65) |
| 4 | `gegserramenti` | G&G Serramenti S.r.l. | Albino | `info@gegserramenti.it` | 8.3s | TIER_1A (P:65) |
| 5 | `tognicoperture` | Togni Coperture | Almenno San Bartolomeo | `info@tognicoperture.com` | 5.7s | TIER_1A (P:56) |
| 6 | `piccininiserrande` | Luigi Piccinini | Pradalunga | `piccininiserrande.bg@gmail.com` | 5.5s | TIER_1A (P:46) |
| 7 | `carminati1894` | Carminati Serramenti Srl | Ponteranica | `m.rajab@carminati1894.com` | 16.9s | TIER_1A (P:117) |
| 8 | `progettorinnovo` | Progetto Rinnovo S.r.l. | Curno | `info@progettorinnovo.it` | 11.2s | TIER_1A (P:89) |
| 9 | `evolutionserramenti` | Evolution Serramenti - Oknoplast | Bergamo | `hello@evolutionserramenti.com` | 14.9s | TIER_1A (P:65) |
| 10 | `serrklass` | Serrklass | Dalmine | `info@serrklass.com` | 17.8s | TIER_1A (P:65) |
| 11 | `bettoniserramenti` | Bettoni Giovanni & C. s.n.c. | Casazza | `info@bettoniserramenti.it` | 5.9s | TIER_1A (P:56) |
| 12 | `serramentiallsystem` | All System | Vertova | `serramentiallsystem@gmail.com` | 7.6s | TIER_1A (P:50) |
| 13 | `camincorchia` | Camin & Corchia | Soragna | `stefania.ajolfi@camincorchia.it` | 9.8s | TIER_1B (P:96) |
| 14 | `aaeaaconsulting` | AA e AA Consulting | Carpi | `amministrazione@aaeaaconsulting.it` | 8.5s | TIER_1B (P:80) |
| 15 | `giannoneecappellini` | Giannone e Cappellini | Formigine | `info@giannoneecappellini.it` | 12.4s | TIER_1B (P:80) |
| 16 | `ageallianz` | Allianz - Agente Valenza Mauro | Reggio nell'Emilia | `correggio1@ageallianz.it` | 5.4s | TIER_1B (P:47) |
| 17 | `assifrati` | Marco Frati Assicurazioni | Parma | `assifrati@libero.it` | 7s | TIER_1B (P:23) |
| 18 | `giomoporteefinestre` | Giomo | Pilastrello | `giomosrl@hotmail.it` | 7.7s | TIER_1A (P:74) |
| 19 | `mvserramenti` | MV Serramenti | Gorlago | `info@mvserramenti.it` | 7.1s | TIER_1A (P:60) |
| 20 | `carrerafabbro` | Carrera s.a.s di Carrera Giovanni& c | Cavenago di Brianza | `carrerasas@libero.it` | 7.1s | TIER_1A (P:32) |
| 21 | `mektra` | C.A.I. | Rieti | `luca.dalberto@mektra.it` | 6.3s | TIER_1C (P:93) |
| 22 | `ascensoriservizimecherini` | Ascensori Servizi Mecherini | Vezzano Ligure | `info@ascensoriservizimecherini.it` | 6s | TIER_1A (P:84) |
| 23 | `neulift` | Elevators | Catania | `elevators@neulift.com` | 16.6s | TIER_1C (P:58) |
| 24 | `ferrolift` | Tutti i diritti sono riservati | Trento | `info@ferrolift.com` | 20s | TIER_1C (P:58) |
| 25 | `smma-ascensori` | S.M.M.A. Manutenzione Montaggio Ascensori | Milano | `smma@smma-ascensori.it` | 28.1s | TIER_1C (P:58) |
| 26 | `viciniporte` | Vicini & C. | Concorezzo | `info@viciniporte.it` | 15.7s | TIER_1C (P:58) |
| 27 | `lift2000` | Lift 2000 GmbH | Lana | `info@lift2000.net` | 10.6s | TIER_1C (P:58) |
| 28 | `assistenzaenergyservice` | Energy Service | Ravenna | `info@assistenzaenergyservice.it` | 13.6s | TIER_1B (P:56) |
| 29 | `blusystemimpianti` | BLU SYSTEM IMPIANTI DI CALLETTI MARIA | Alfonsine | `info@blusystemimpianti.it` | 8.8s | TIER_1B (P:56) |
| 30 | `ristrutturaerinnova` | Ristrutture e Rinnova | Bareggio | `info@ristrutturaerinnova.com` | 13.9s | TIER_1B (P:56) |
| 31 | `monisergio` | Moni Sergio S.r.l. - Riscaldamento | Ravenna | `info@monisergio.it` | 6.7s | TIER_1B (P:51) |
| 32 | `eargroup` | Ear Group Impianti Fotovoltaici | Sant'Agata Feltria | `info@eargroup.it` | 7.3s | TIER_1B (P:51) |
| 33 | `bertoniimpianti` | Bertoni Termoidraulica | Lugo | `faenza@bertoniimpianti.it` | 5.5s | TIER_1B (P:47) |
| 34 | `ecoenergysolution` | Eco Energy | Manduria | `ecoenergymast@gmail.com` | 5.3s | TIER_1B (P:37) |
| 35 | `nobisan` | Depuratori D'Acqua Nobisan | Modena | `info@nobisan.com` | 5.3s | TIER_1D (P:63) |

## 4. Step 2 Inviati Oggi (30)
| # | Slug | Azienda | Email | Tier / Score |
|---|---|---|---|---|
| 1 | `italinfissi` | ITALINFISSI | `francesca@italinfissi.it` | TIER_1A (P:108) |
| 2 | `realeinfissi` | Reale Infissi srl | `preventivi@realeinfissi.it` | TIER_1A (P:104) |
| 3 | `infissimobili` | M.OTTO Infissi mobili | `mauro.arosio@infissimobili.it` | TIER_1A (P:100) |
| 4 | `szinfissi` | SZ INFISSI | `info@szinfissi.it` | TIER_1A (P:95) |
| 5 | `perinifinestre` | Perini Finestre | `ivan@perinifinestre.com` | TIER_1A (P:92) |
| 6 | `sistemifotovoltaici` | SistemiFotovoltaici | `contatti@sistemifotovoltaici.com` | TIER_1B (P:90) |
| 7 | `furnaritendaggi` | Furnari Tendaggi | `info@furnaritendaggi.it` | TIER_1A (P:89) |
| 8 | `rienergia` | RIenergia | `riccardo.rinoldi@rienergia.net` | TIER_1B (P:89) |
| 9 | `metroarredo` | Metroarredo | `info@metroarredo.com` | TIER_1A (P:88) |
| 10 | `sealinfissi` | Seal Infissi e Serramenti in alluminio | `info@sealinfissi.it` | TIER_1A (P:88) |
| 11 | `dimensioneserramenti` | Dimensione Serramenti Srl a s.u. | `bolognapoint@dimensioneserramenti.com` | TIER_1A (P:88) |
| 12 | `cifapm` | C.I.F.A. | `p.massimiliano@cifapm.it` | TIER_1A (P:85) |
| 13 | `serramentievetrate` | Serramenti e Vetrate Panoramiche | `stefano.golovei@gmail.com` | TIER_1A (P:83) |
| 14 | `astec` | Astec | `astec@astec.it` | TIER_1A (P:80) |
| 15 | `cosemainfissi` | CO.SE.MA. snc | `commerciale@cosemainfissi.it` | TIER_1A (P:80) |
| 16 | `intergroupitalia` | Intergroup Italia Srl | `info@intergroupitalia.it` | TIER_1B (P:78) |
| 17 | `tillmanns` | Tillmanns | `tillmanns@tillmanns.it` | TIER_1D (P:77) |
| 18 | `sisecosrl` | S.I.SE.CO | `g.spinelli@sisecosrl.it` | TIER_1B (P:77) |
| 19 | `coaainfissi` | C.O.A.A. INFISSI | `info@coaainfissi.it` | TIER_1A (P:76) |
| 20 | `italserramenti` | Italserramenti | `info@italserramenti.it` | TIER_1A (P:75) |
| 21 | `infix` | Finestre PVC, Alluminio, Legno | `commerciale@infix.it` | TIER_1A (P:74) |
| 22 | `albaleasing` | Alba Leasing S.p.a. | `mail.gestionemoratorie@albaleasing.eu` | TIER_1B (P:73) |
| 23 | `atenergy` | AT ENERGY srl | `info@atenergy.it` | TIER_1B (P:73) |
| 24 | `ceigroup` | CEI GROUP | `ceigroup@ceigroup.it` | TIER_1B (P:70) |
| 25 | `veronaconsulting` | Verona Consulting | `info@veronaconsulting.it` | TIER_1B (P:69) |
| 26 | `isocaf` | Isocaf | `isocaftn@isocaf.it` | TIER_1B (P:69) |
| 27 | `svetecologia` | S.V.E.T. Srl | `commerciale@svetecologia.it` | TIER_1B (P:69) |
| 28 | `amorelli` | Francesco Amorelli & C. | `amorelli@amorelli.it` | TIER_1B (P:69) |
| 29 | `spgodontotecnico` | SPG Laboratorio Odontotecnico a Brescia | `paolo.giacomini@spgodontotecnico.it` | OTHER (P:67) |
| 30 | `rinoldisnc` | Falegnameria Artigiana Rinoldi | `falegnameria.rino@gmail.com` | TIER_1A (P:66) |

## 5. Step 3 Inviati Oggi (12)
`maslogistics`, `progettolavoro`, `baier-michels`, `airtechservice`, `ramserramenti`, `adriaticaimpianti`, `reggianiscaffalature`, `emme-italia`, `ekotec`, `wigmann`, `cremoniniscaffali`, `maxa`

## 6. Step 4 Breakup Inviati Oggi (8)
`gitab`, `giovannaperona`, `pmpserramenti`, `isartidelweb`, `pfportefinestre`, `promo`, `spazioagostini`, `wrappinginteriordesign`

## 7. Avvisi & Anomalie Rilevate
- Nessuna anomalia rilevata durante l'esecuzione.
