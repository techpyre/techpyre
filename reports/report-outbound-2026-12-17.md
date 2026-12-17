# Report Giornaliero Outbound - TechPyre Studio (2026-12-17)

- **Finestra esecuzione:** `17/12/2026, 09:00:24` -> `17/12/2026, 09:30:24` (Europe/Rome · ~30 min)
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
| **Step 1** (Scouting + First Touch) | **35** | target 35 (19 keyword) | `{"TIER_1A":16,"TIER_1B":9,"TIER_1C":4,"TIER_1D":6}` |
| **Step 2** (Follow-Up In-Thread + Demo) | **30** | max 30 (su 104 pronti) | `{"TIER_1C":5,"TIER_1D":11,"TIER_1B":7,"TIER_2":5,"OTHER":1,"TIER_1A":1}` |
| **Step 3** (Value Drop + WhatsApp) | **12** | max 12 (su 714 pronti) | `{"TIER_1D":1,"TIER_1B":1,"TIER_1A":6,"TIER_2":1,"TIER_1C":3}` |
| **Step 4** (Breakup) | **8** | max 8 (su 76 pronti) | `{"TIER_1B":2,"TIER_1A":6}` |
| **Totale invii oggi** | **85** | max 85/g | - |

- **Database CRM a fine giornata:** Totale `1391` · **Hot Lead `5`** · Step 1 `213` · Step 2 `824` · Step 3 `116` · Step 4 `160` · New `1` · Invii storici `2984`

## 3. Step 1 Inviati Oggi (35)
| # | Slug | Azienda | Città | Email | LCP | Tier / Score |
|---|---|---|---|---|---|---|
| 1 | `collegnotende` | Collegno Tende | Collegno | `collegnotende@gmail.com` | 25.5s | TIER_1A (P:47) |
| 2 | `laborvetro` | Labor Vetro | Torino | `info@laborvetro.org` | 11.1s | TIER_1A (P:65) |
| 3 | `brunotende` | Bruno Tende | Asti | `info@brunotende.it` | 12.7s | TIER_1A (P:77) |
| 4 | `clima-t` | Clima.T | Bologna | `info@clima-t.com` | 7.4s | TIER_1B (P:51) |
| 5 | `crottiangelo` | Crotti Angelo Via Bologna | Ciserano | `info@crottiangelo.it` | 5.1s | TIER_1B (P:47) |
| 6 | `comcommercio` | comcommercio srls | Roma | `info@comcommercio.com` | 16.5s | TIER_1A (P:65) |
| 7 | `falegnameriabertolino` | Falegnameria Bertolino | Moncalieri | `falegname.bertolino@libero.it` | 16.1s | TIER_1A (P:37) |
| 8 | `bettaticarrellielevatori` | Bettati Carrelli Elevatori | Reggio nell'Emilia | `sales@bettaticarrellielevatori.it` | 7s | TIER_1C (P:69) |
| 9 | `unioncarlogistica` | Union Car Logistica Srl | Campogalliano | `info@unioncarlogistica.it` | 8.2s | TIER_1C (P:58) |
| 10 | `cityclima` | City Clima | Modena | `commerciale@cityclima.it` | 21.6s | TIER_1B (P:72) |
| 11 | `acquapurabologna` | SCAGLIONI MAURIZIO | Marzabotto | `info@acquapurabologna.it` | 8.8s | TIER_1B (P:68) |
| 12 | `zannonicarpi` | Zannoni Impianti | Carpi | `info@zannonicarpi.it` | 8.6s | TIER_1B (P:56) |
| 13 | `serramenti-marvulli` | Falegnameria Marvulli | Ceresole Alba | `daniele.cappello@serramenti-marvulli.com` | 5.5s | TIER_1A (P:96) |
| 14 | `lbimpianti` | LB Impianti | Torino | `info@lbimpianti.it` | 9.2s | TIER_1A (P:89) |
| 15 | `stratta1887` | Stratta Luigi | Bollengo | `info@stratta1887.it` | 7.1s | TIER_1A (P:60) |
| 16 | `4csrl` | 4C Srl | Saccolongo | `stefano@4csrl.it` | 9.7s | TIER_1D (P:76) |
| 17 | `ipoliplast` | Poliplast Srl | Montecchio Maggiore | `info@ipoliplast.com` | 6.1s | TIER_1D (P:55) |
| 18 | `nsoft` | Italstampi S.r.l. Sede | Cartigliano | `italstampi@nsoft.it` | 8.9s | TIER_1D (P:48) |
| 19 | `saviplast` | Saviplast | Lonigo | `info@saviplast.com` | 6.6s | TIER_1D (P:43) |
| 20 | `faccinautotrasporti` | F e S Autotrasporti | Grumolo delle Abbadesse | `lodoccin@gmail.com` | 13.8s | TIER_1D (P:38) |
| 21 | `settiferramenta` | Setti Ferramenta S.r.l. | Modena | `commerciale@settiferramenta.it` | 27.4s | TIER_1C (P:98) |
| 22 | `msw` | Semenfer | Sant'Antonio | `media@msw.it` | 13s | TIER_1C (P:58) |
| 23 | `fineagroup` | FINEA GROUP SRL | San Giovanni in Persiceto | `info@fineagroup.it` | 12.1s | TIER_1B (P:56) |
| 24 | `global-impianti` | Global Impianti | Casalgrande | `amministrazione@global-impianti.it` | 9.2s | TIER_1B (P:56) |
| 25 | `elektresasrl` | Elektresa | Calderara di Reno | `info@elektresasrl.it` | 7.8s | TIER_1B (P:51) |
| 26 | `ocsai` | Ocsai - Organismo di Certificazione | Vignola | `info@ocsai.org` | 5.6s | TIER_1B (P:47) |
| 27 | `catanzaroserramenti` | Catanzaro Serramenti | Torino | `catanzaroserramenti05@gmail.com` | 15.6s | TIER_1A (P:67) |
| 28 | `innovazioneserramenti` | Innovazione Serramenti | Collegno | `info@innovazioneserramenti.it` | 21.7s | TIER_1A (P:65) |
| 29 | `bs-sistemi` | Bs Sistemi | Mozzate | `info@bs-sistemi.it` | 8.8s | TIER_1D (P:48) |
| 30 | `audagna` | AUDAGNA CAV. LUIGI | Leinì | `info@audagna.com` | 10s | TIER_1A (P:65) |
| 31 | `indueallestimenti` | Indue Allestimenti | Torino | `indueallestimenti@gmail.com` | 10s | TIER_1A (P:55) |
| 32 | `centroinfissitorino` | Centro Infissi | Torino | `info@centroinfissitorino.it` | 10.1s | TIER_1A (P:89) |
| 33 | `vemasnc` | VEMA sas | Villar San Costanzo | `info@vemasnc.it` | 10.3s | TIER_1A (P:65) |
| 34 | `chiavazzaecapello` | Tende da Sole Chiavazza & Capello | Sanfrè | `info@chiavazzaecapello.it` | 7.6s | TIER_1A (P:60) |
| 35 | `eikonos` | Fabbri Express | Cuneo | `info@eikonos.net` | 7s | TIER_1A (P:60) |

## 4. Step 2 Inviati Oggi (30)
| # | Slug | Azienda | Email | Tier / Score |
|---|---|---|---|---|
| 1 | `gpmcarrelli` | Gpm Tregi | `info@gpmcarrelli.it` | TIER_1C (P:52) |
| 2 | `adriaticaindustriale` | ADRIATICA INDUSTRIALE MACCHINE Srl | `info@adriaticaindustriale.com` | TIER_1C (P:51) |
| 3 | `riccardiattrezzature` | RICCARDI ATTREZZATURE Srl | `info@riccardiattrezzature.it` | TIER_1D (P:50) |
| 4 | `grunoleggio` | Razza Noleggi | `info@grunoleggio.net` | TIER_1C (P:50) |
| 5 | `filippiimpianti` | Filippi Impianti di Filippi Andrea | `info@filippiimpianti.it` | TIER_1B (P:50) |
| 6 | `metalsistempiemonte` | Metalsistem Piemonte | `info@metalsistempiemonte.com` | TIER_1C (P:50) |
| 7 | `meneghinigiovannisrl` | Meneghini Giovanni | `info@meneghinigiovannisrl.it` | TIER_2 (P:49) |
| 8 | `studiodentisticocastellani` | Castellani Dr. Stefano Studio Dentistico | `segreteria@studiodentisticocastellani.com` | OTHER (P:49) |
| 9 | `basis` | Basis Orologi Industriali | `info@basis.it` | TIER_2 (P:49) |
| 10 | `tgm` | Tgm - Tecnomachines | `info@tgm.it` | TIER_2 (P:49) |
| 11 | `grossule` | Grossule | `info@grossule.it` | TIER_2 (P:49) |
| 12 | `impresadipuliziedoctorlux` | Doctor Lux | `doctorluxdimesuracaalberto@gmail.com` | TIER_1C (P:49) |
| 13 | `alconpress` | AL.CON.PRESS. S.r.l. con unico socio | `tecnico@alconpress.it` | TIER_1D (P:49) |
| 14 | `tecnostampi` | Tecnostampi | `info@tecnostampi.net` | TIER_1D (P:49) |
| 15 | `bz-srl` | B.Z. Srl. | `ufficiotecnico@bz-srl.it` | TIER_1D (P:49) |
| 16 | `nobiliimpianti` | Nobili Impianti Termoidraulica | `info@nobiliimpianti.com` | TIER_1B (P:49) |
| 17 | `becocostruzioni` | Beco Costruzioni srl | `info@becocostruzioni.com` | TIER_1B (P:49) |
| 18 | `campanamirco` | Campana Mirco e Figli | `export@campanamirco.it` | TIER_1D (P:49) |
| 19 | `lenergy` | Lenergy Spa | `customercare@lenergy.it` | TIER_1B (P:49) |
| 20 | `ceramichegrimaldi` | Ceramiche Grimaldi S.r.l. | `info@ceramichegrimaldi.it` | TIER_1B (P:49) |
| 21 | `lincotek` | Lincotek Equipment S.p.A. | `group@lincotek.com` | TIER_2 (P:47) |
| 22 | `elit-srl` | EL.IT SRL | `elpuntoit@gmail.com` | TIER_1B (P:47) |
| 23 | `studiotreamministrazioni` | STUDIO TRE S.A.S. DI SOSSO MARCO & C. | `segreteria@studiotreamministrazioni.it` | TIER_1D (P:47) |
| 24 | `elettrotecnicaiurino` | Elettrotecnica Iurino | `elettrotecnicaiurino@gmail.com` | TIER_1B (P:46) |
| 25 | `bebmoulding` | B&B injection moulding | `beb@bebmoulding.it` | TIER_1D (P:46) |
| 26 | `mgstampi` | Cava.Mg S.r.l | `info@mgstampi.com` | TIER_1D (P:46) |
| 27 | `poldimichele` | Poldi Michele | `info@poldimichele.it` | TIER_1D (P:46) |
| 28 | `vertexpistons` | Vertex | `info@vertexpistons.com` | TIER_1D (P:46) |
| 29 | `serramentidesign` | Serramenti Design | `serramentidesign@libero.it` | TIER_1A (P:46) |
| 30 | `ideal-casa` | Ideal Casa | `info@ideal-casa.it` | TIER_1D (P:45) |

## 5. Step 3 Inviati Oggi (12)
`tillmanns`, `sisecosrl`, `ascensoriservizimecherini`, `vetratepanoramicheitaliane`, `ediluno`, `falegnameriaaddasrl`, `teknors`, `chiapparoli`, `dras`, `coaainfissi`, `italserramenti`, `foreverything`

## 6. Step 4 Breakup Inviati Oggi (8)
`fotovoltaicoaziendeincentivi2026`, `serviceautomazioni`, `dimensioneserramenti`, `cifapm`, `tecno2srl`, `ecolamp`, `blulineservizi`, `cometalserramenti`

## 7. Avvisi & Anomalie Rilevate (1)
- Step 1 [compressoribmf] (i...@.......it): Can't send mail - all recipients were rejected: 550 5.5.0 <"i..."@.......it> invalid address '"i..."@.......it'
