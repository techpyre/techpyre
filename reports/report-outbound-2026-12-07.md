# Report Giornaliero Outbound - TechPyre Studio (2026-12-07)

- **Finestra esecuzione:** `07/12/2026, 09:05:41` -> `07/12/2026, 10:06:06` (Europe/Rome · ~60 min)
- **Script:** `scripts/daily-outbound-automation.mjs`
- **Policy attiva:** Step 1 `35/g` · Step 2 `30/g` (delay `>= 3g`) · Step 3 `12/g` · Step 4 `8/g` · Jitter `7.5-16.5s`
- **Google Drive CRM:** https://docs.google.com/spreadsheets/d/12rHG46b8sG64BTFQA1gMWNPfBfXBekMD/edit (`synced: true`)
- **Notion CRM:** `synced: false` (NOTION_TOKEN non configurato in .env.local)
- **GitHub & Deploy:** commit selettivo automatico su `origin/main` (solo `src/data/`, `public/leads/`, `TechPyre_Outbound_CRM.xlsx`, `reports/`) + deploy Vercel Production

---

## 1. Triage Inbox Pre-Run (Fase 0 IMAP Read-Only)

- Stato: saltato (IMAP non raggiungibile (unable to get local issuer certificate)).

---

## 2. Bilancio Invii & Stato Database CRM

| Fase | Inviati Oggi | Target / Disponibili | Mix Nicchie (Tier) |
|---|---:|---|---|
| **Step 1** (Scouting + First Touch) | **0** | target 35 (0 keyword) | `{}` |
| **Step 2** (Follow-Up In-Thread + Demo) | **0** | max 30 (su 196 pronti) | `{}` |
| **Step 3** (Value Drop + WhatsApp) | **0** | max 12 (su 630 pronti) | `{}` |
| **Step 4** (Breakup) | **0** | max 8 (su 56 pronti) | `{}` |
| **Totale invii oggi** | **0** | max 85/g | - |

- **Database CRM a fine giornata:** Totale `1097` · **Hot Lead `3`** · Step 1 `200` · Step 2 `662` · Step 3 `80` · Step 4 `89` · New `0` · Invii storici `2241`

## 7. Avvisi & Anomalie Rilevate (5)
- Triage IMAP saltato: IMAP non raggiungibile (unable to get local issuer certificate)
- Step 3 [italinfissi] (francesca@italinfissi.it): unable to get local issuer certificate
- Step 3 [realeinfissi] (preventivi@realeinfissi.it): unable to get local issuer certificate
- Step 3 [coopservice] (romina.randellini@coopservice.it): unable to get local issuer certificate
- Circuit breaker SMTP attivato dopo 3 errori consecutivi (unable to get local issuer certificate).
