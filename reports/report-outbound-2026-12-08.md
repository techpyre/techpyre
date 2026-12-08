# Report Giornaliero Outbound - TechPyre Studio (2026-12-08)

- **Finestra esecuzione:** `08/12/2026, 09:09:38` -> `08/12/2026, 10:15:50` (Europe/Rome · ~66 min)
- **Script:** `scripts/daily-outbound-automation.mjs`
- **Policy attiva:** Step 1 `35/g` · Step 2 `30/g` (delay `>= 3g`) · Step 3 `12/g` · Step 4 `8/g` · Jitter `7.5-16.5s`
- **Google Drive CRM:** https://docs.google.com/spreadsheets/d/12rHG46b8sG64BTFQA1gMWNPfBfXBekMD/edit (`synced: false`)
- **Notion CRM:** `synced: false` (NOTION_TOKEN non configurato in .env.local)
- **GitHub & Deploy:** commit selettivo automatico su `origin/main` (solo `src/data/`, `public/leads/`, `TechPyre_Outbound_CRM.xlsx`, `reports/`) + deploy Vercel Production

---

## 1. Triage Inbox Pre-Run (Fase 0 IMAP Read-Only)

- Messaggi ispezionati: **2** (nuovi elaborati: **2**)
- **Nuovi HOT_LEAD rilevati:** **1**
- **Opportunità White-Label Agenzie:** **0**
- **Disiscrizioni -> BLACKLISTED:** 0
- **Bounce permanenti -> INVALID:** 1
- **Ticket bot -> INVALID:** 0

### Azioni Immediate Richieste (Hot Lead / Agenzie)
| Azione | Azienda (Slug) | Mittente | Oggetto |
|---|---|---|---|
| **HOT_LEAD_DETECTED** | GIMATEC srl (`gimatec`) | `gimatec@gimatec.com` | SIAMO CHIUSI PER IL PONTE DELL'IMMACOLATA |

---

## 2. Bilancio Invii & Stato Database CRM

| Fase | Inviati Oggi | Target / Disponibili | Mix Nicchie (Tier) |
|---|---:|---|---|
| **Step 1** (Scouting + First Touch) | **13** | target 35 (7 keyword) | `{"TIER_1A":5,"TIER_1B":4,"TIER_1C":4}` |
| **Step 2** (Follow-Up In-Thread + Demo) | **30** | max 30 (su 164 pronti) | `{"TIER_1A":10,"TIER_1B":12,"TIER_1C":2,"TIER_2":1,"TIER_1D":1,"OTHER":4}` |
| **Step 3** (Value Drop + WhatsApp) | **12** | max 12 (su 648 pronti) | `{"TIER_1B":3,"TIER_1A":9}` |
| **Step 4** (Breakup) | **8** | max 8 (su 60 pronti) | `{"TIER_2":1,"TIER_1A":3,"TIER_1C":2,"TIER_1B":1,"OTHER":1}` |
| **Totale invii oggi** | **63** | max 85/g | - |

- **Database CRM a fine giornata:** Totale `1145` · **Hot Lead `4`** · Step 1 `185` · Step 2 `698` · Step 3 `88` · Step 4 `104` · New `0` · Invii storici `2389`

## 3. Step 1 Inviati Oggi (13)
| # | Slug | Azienda | Città | Email | LCP | Tier / Score |
|---|---|---|---|---|---|---|
| 1 | `posatime` | Posatime | Castel d'Azzano | `info@posatime.it` | 21.1s | TIER_1A (P:57) |
| 2 | `vegaserramenti` | Vega Serramenti Srl | Pastrengo | `info@vegaserramenti.it` | 5.8s | TIER_1A (P:56) |
| 3 | `rivalore` | Rivalore Srl | San Bonifacio | `rivalore.srl@gmail.com` | 16.6s | TIER_1A (P:55) |
| 4 | `fusiegidiosas` | Fusi Egidio | Bulciago | `info@fusiegidiosas.it` | 6.2s | TIER_1B (P:63) |
| 5 | `elettrotecnicaiurino` | Elettrotecnica Iurino | Bari | `elettrotecnicaiurino@gmail.com` | 10.4s | TIER_1B (P:46) |
| 6 | `interventinfune` | Interventi in Fune | Palermo | `info@interventinfune.it` | 16.5s | TIER_1C (P:70) |
| 7 | `marzocchini` | Marzocchini | Bologna | `commerciale@marzocchini.it` | 7.8s | TIER_1C (P:69) |
| 8 | `tbnoleggio` | T.B. Noleggio Srl | Faenza | `noleggio@tbnoleggio.it` | 6.7s | TIER_1C (P:69) |
| 9 | `italdem` | Italdem | Bitonto | `info@italdem.com` | 8.1s | TIER_1C (P:58) |
| 10 | `finex` | Finex S.r.l. | Pozzo | `assist@finex.it` | 17.8s | TIER_1A (P:65) |
| 11 | `falegnameriaellegi` | Falegnamerie Ellegi Snc. | Roncà | `info@falegnameriaellegi.it` | 7.1s | TIER_1A (P:60) |
| 12 | `tecnoimpiantifvg` | Tecno Impianti | Feletto Umberto | `info@tecnoimpiantifvg.it` | 11.2s | TIER_1B (P:56) |
| 13 | `loscofrigoassistance` | Losco Frigoassistance S.r.l. | Porpetto | `info@loscofrigoassistance.it` | 11.5s | TIER_1B (P:56) |

## 4. Step 2 Inviati Oggi (30)
| # | Slug | Azienda | Email | Tier / Score |
|---|---|---|---|---|
| 1 | `serramentisavoldelli` | Serramenti Savoldelli S.r.l. | `info@serramentisavoldelli.com` | TIER_1A (P:62) |
| 2 | `gegserramenti` | G&G Serramenti S.r.l. | `info@gegserramenti.it` | TIER_1A (P:62) |
| 3 | `evolutionserramenti` | Evolution Serramenti - Oknoplast | `hello@evolutionserramenti.com` | TIER_1A (P:62) |
| 4 | `serrklass` | Serrklass | `info@serrklass.com` | TIER_1A (P:62) |
| 5 | `assistenza-inverter` | Assistenza Inverter | `info@assistenza-inverter.com` | TIER_1B (P:61) |
| 6 | `glelettricaindustriale` | All Rights Reserved. Via Padania | `info@glelettricaindustriale.it` | TIER_1B (P:61) |
| 7 | `tecnoeffesrl` | Tecnoeffe | `info@tecnoeffesrl.com` | TIER_1C (P:61) |
| 8 | `autorimessaboccaccio` | Autorimessa Boccaccio | `trefolonipaolo@gmail.com` | TIER_1B (P:61) |
| 9 | `ininfissi` | IN Infissi snc | `info@ininfissi.it` | TIER_1A (P:61) |
| 10 | `sandriniserrande` | Sandrini Serrande S.r.l. | `info@sandriniserrande.it` | TIER_1A (P:61) |
| 11 | `becchettibal` | Becchetti Angelo Bal | `info@becchettibal.com` | TIER_1A (P:61) |
| 12 | `seradserramenti` | Serad Serramenti | `info@seradserramenti.it` | TIER_1A (P:61) |
| 13 | `bianchizanzariere` | Bianchi Zanzariere | `info@bianchizanzariere.it` | TIER_1A (P:61) |
| 14 | `climat-srl` | Climat Srl | `contatti@climat-srl.it` | TIER_1B (P:60) |
| 15 | `buosiivano` | BUOSI IMPIANTI srl | `info@buosiivano.com` | TIER_1B (P:60) |
| 16 | `pllattoneria` | P.L. LATTONERIA EDILE SRL | `info@pllattoneria.it` | TIER_1B (P:60) |
| 17 | `assistenzefotovoltaico` | Assistenze Fotovoltaico S.p.A. | `contatti@assistenzefotovoltaico.it` | TIER_1B (P:60) |
| 18 | `azzurrogas` | Azzurro Gas snc. | `info@azzurrogas.it` | TIER_1B (P:60) |
| 19 | `zerometano` | zerometano | `info@zerometano.it` | TIER_1B (P:60) |
| 20 | `rsm-service` | RSM Service srl. | `info@rsmservice1.it` | TIER_1B (P:60) |
| 21 | `elettrotecnica-bertani` | L'ELETTROTECNICA DI BERTANI | `info@elettrotecnica-bertani.it` | TIER_2 (P:60) |
| 22 | `nobisan` | Depuratori D'Acqua Nobisan | `info@nobisan.com` | TIER_1D (P:60) |
| 23 | `falegnameriafratellibertoldo` | Falegnameria F.lli Bertoldo | `bertoldosrl@gmail.com` | TIER_1A (P:59) |
| 24 | `finanziariaitalia` | Finanziaria Italia - Prestiti Rho | `info@finanziariaitalia.it` | TIER_1B (P:59) |
| 25 | `cabpolidiagnostico` | Cab s.r.l. | `info@cabpolidiagnostico.it` | OTHER (P:59) |
| 26 | `gpzespositori` | G.P.Z | `sandra@gpzespositori.it` | OTHER (P:58) |
| 27 | `mongodi` | Autotrasporti Mongodi | `info@mongodi.com` | TIER_1C (P:57) |
| 28 | `pedronisrl` | Pedroni Srl | `impiantipedroni@gmail.com` | TIER_1B (P:57) |
| 29 | `ediliziapetri` | Edilizia Petri S.r.l. | `petri@ediliziapetri.it` | OTHER (P:57) |
| 30 | `barbieriparquet` | Fratelli Barbieri 10 | `info@barbieriparquet.it` | OTHER (P:57) |

## 5. Step 3 Inviati Oggi (12)
`impresind`, `emmecisistemisrl`, `bassanoautomazioni`, `easygateautomazioni`, `fotovoltaicoaziendeincentivi2026`, `granziera`, `szinfissi`, `tecno2srl`, `ecolamp`, `blulineservizi`, `cometalserramenti`, `radiciserramenti`

## 6. Step 4 Breakup Inviati Oggi (8)
`airtechservice`, `ramserramenti`, `cremoniniscaffali`, `wigmann`, `maxa`, `interiorlive`, `teknoalfa`, `srnurbanlogistics`

## 7. Avvisi & Anomalie Rilevate
- Nessuna anomalia rilevata durante l'esecuzione.
