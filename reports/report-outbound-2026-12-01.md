# Report Giornaliero Outbound & Analisi Anomalie — TechPyre Studio (`01/12/2026`)

- **Data esecuzione:** Martedì `01/12/2026` (`09:01:14` -> `09:39:24` Europe/Rome · durata ~38 minuti)
- **Script eseguito:** `scripts/daily-outbound-automation.mjs`
- **Firma outbound verificata:** `Riccardo Granza - TechPyre Studio` · `+39 379 115 9352` · `riccardo.granza@techpyre.eu`
- **Commit GitHub (`origin/main`):** `02d1552` (`239 files changed, 6037 insertions(+), 438 deletions(-)`)
- **Google Drive CRM (`TechPyre_Outbound_CRM.xlsx`):** https://docs.google.com/spreadsheets/d/12rHG46b8sG64BTFQA1gMWNPfBfXBekMD/edit (`362.9 KB`, sincronizzato `2026-12-01T08:39:13.253Z`)

---

## 1. Bilancio Complessivo & KPI

| Fase / Canale | Risultato Oggi | Target / Atteso | Stato |
|---|---:|---:|---|
| **Step 1** (Scouting + First Touch) | **10** | fino a 35 | Parziale (esaurito pool di 55 keyword) |
| **Step 2** (Follow-Up In-Thread + Demo) | **40** | 40 (su 204 disponibili) | Completato (ordine cronologico) |
| **Step 3** (Value Drop) | **15** | 15 (su 479 disponibili) | Completato |
| **Step 4** (Breakup) | **15** | 15 (su 27 disponibili) | Completato |
| **Totale email inviate oggi** | **80** | - | Tutte salvate in `src/data/outreach-history.json` |
| **Excel & Google Drive** | Aggiornato (`362.9 KB`) | Sync per update + finale | Riuscito (`googleDriveSynced: true`) |
| **GitHub (`origin/main`)** | Commit `02d1552` | Push automatico | Riuscito |
| **Vercel CLI (`vercel --prod --yes`)** | `Error: Not authorized` | Deploy diretto CLI | Fallito CLI; **demo live HTTP 200** via Git auto-deploy |
| **Notion CRM** | Non sincronizzato | Sync opzionale | Disattivo (`NOTION_TOKEN` assente in `.env.local`) |

### Stato Database CRM a Fine Giornata
- **Totale lead in database:** `1.034`
- **Hot Lead:** `1`
- **Step 1 (`CONTACTED_STEP_1`):** `176`
- **Step 2 (`CONTACTED_STEP_2`):** `585`
- **Step 3 (`CONTACTED_STEP_3`):** `71`
- **Step 4 (`CONTACTED_STEP_4`):** `72`
- **New (`NEW`):** `6` nel KPI Excel (`7` file su disco)
- **Totale invii SMTP storici:** `2.071`

---

## 2. Tutte le Cose Andate Storto (Errori, Bug e Anomalie)

### 2.1 Quota Step 1 ferma a `10/35` (Pool Keyword Esaurito + Lentezza)
- **Sintomo:** lo script è rimasto in esecuzione ~38 minuti (`09:01:14` -> `09:39:24`) e si è fermato a **10 nuovi Step 1** invece di raggiungere 35.
- **Causa tecnica:** in `scripts/daily-outbound-automation.mjs` (`B2B_KEYWORD_POOL`, righe 73-142), il pool contiene esattamente `55` keyword e il ciclo `while` le scorre una sola volta (`kwIdx < rotatedKeywords.length`). Su un database già arrivato a `1.034` lead, **45 keyword su 55** non hanno restituito alcun nuovo dominio qualificato (siti già in archivio, `LCP < 5.0s`, o scartati).
- **Lead `NEW` rimasti fermi su disco (`7` totali):**
  - **4 duplicati di aziende già contattate** sotto un altro slug (bloccati dalla deduplica su `sentEmailStep1`, ma rimasti sporchi in stato `NEW`):
    - `futuraserramenti` (`commerciale@futuraserramenti.it` -> già contattata come `promo`)
    - `gitiessecarpenterie` (`info@gitiessecarpenterie.com` -> già contattata come `gitiessecarpenteriesrl`)
    - `nsoft` (`pakei@nsoft.it` -> già contattata come `officinameccanicapakei`)
    - `serramentitreviso` (`info@br1infissi.it` -> già contattata come `br1infissi`)
  - **3 non idonei ai filtri minimi:**
    - `sidalverona` (`LCP 3.7s` < 5.0s)
    - `thermo-system` (`LCP 4.2s` < 5.0s e URL `paginegialle.it`)
    - `weforgreen` (`LCP 2.5s` < 5.0s)

### 2.2 Bug `isHardBlockedEmail`: Inviato Step 2 a una PEC (`eliostende@pecimprese.it`)
- **Sintomo:** tra i 40 invii Step 2 figura `eliostenderozzano` con destinatario **`eliostende@pecimprese.it`**.
- **Causa tecnica:** in `src/lib/scoutService.ts` (righe 674-787), `PLACEHOLDER_EMAIL_DOMAINS` verifica `"pec."` (con punto finale), mentre `HARD_BLOCKED_EMAIL_PREFIXES` (`"pec"`, `"legalmail"`, `"arubapec"`, `"postecert"`, ...) controlla **solo `localPart`** e non `domainPart`. Un dominio come `pecimprese.it` supera quindi entrambi i controlli.

### 2.3 Nomi Azienda e Destinatari Inquinati dallo Scraping
- **Nomi malformati/troncati inseriti in oggetti e testi email:**
  - Step 1: `Cab s.r.l..` (`cabpolidiagnostico`), `Riparazione Casa .` (`riparazionecasa`)
  - Step 2: **`Innovea 2026.`** (`mgverniciaturesrl` — testo/copyright estratto al posto della ragione sociale), **`Ver`** (`vermec` — nome troncato)
- **Email fuori target / reparto errato / webmail consumer:**
  - Step 2: `seab` -> `info.sparkasse-arena@seab.bz.it` (casella specifica dell'impianto/arena), `climacento` -> `ufficiomanutenzione@climacento.it`, `sacchettilucio` -> `ordini@sacchettilucio.it`.
  - Diverse caselle consumer (`libero.it`, `virgilio.it`, `tiscali.it`, `inwind.it`) presenti su Step 1-4.

### 2.4 `vercel --prod --yes` Fallito con Falso Positivo nel Log + Finestra `404`
- **Sintomo:** in Fase 4/4 (riga 296 del log), `vercel --prod --yes` è fallito con **`Error: Not authorized`**, ma lo script ha comunque stampato `[DEPLOY] Vercel Production aggiornato!` perché `scripts/daily-outbound-automation.mjs` (riga 667) non verifica `status === 0` su `spawnSync("vercel", ...)`.
- **Impatto:** subito dopo il push su GitHub (`02d1552`), le nuove demo rispondevano `404` fino al completamento dell'auto-deploy Git -> Vercel. Alla verifica delle `19:10`, tutte e 10 le nuove demo rispondono **`HTTP 200`**.

### 2.5 Sync Excel/Drive Mancante Dentro i Loop di Step 3 e Step 4
- **Sintomo:** in `scripts/daily-outbound-automation.mjs` (righe 477-541), i loop di **Step 3** (15 invii) e **Step 4** (15 invii) non chiamano `generateExcelCrm({ syncNotion: false })` dopo ogni singolo invio (a differenza di Step 1 e Step 2). L'allineamento è avvenuto comunque a fine script in Fase 3/4, ma non in tempo reale dopo ciascun singolo update Step 3/4.

### 2.6 Anomalie Minori di Workspace e Configurazione
- **Notion non sincronizzato:** `NOTION_TOKEN non configurato in .env.local` (`notionSynced: false`).
- **Asset orfano committato in `02d1552`:** `public/leads/ge-snc/logo.png` senza file `src/data/leads/ge-snc.json`.
- **Identità Git non configurata esplicitamente:** il commit `02d1552` usa l'autore auto-rilevato da macOS (`Riccardo Granza <riccardogranza@Mac.homenet.telecomitalia.it>`).
- **Residui pregressi inclusi nel commit:** `24+` lead precedenti rimasti non committati prima delle `09:00` sono stati inclusi nel commit `02d1552`.

---

## 3. Dettaglio Invii della Giornata

### 3.1 Step 1 Inviati (10 nuovi lead · tutte le demo verificate HTTP 200 alle 19:10)
| # | Slug | Azienda | Città | Email | LCP |
|---|---|---|---|---|---|
| 1 | `casacapra` | Casa Capra Falegnameria di Capra Giorgio | Verona | `casacapra@tiscali.it` | 13s |
| 2 | `oliverisrl` | Oliveri Srl | Martellago | `info@oliverisrl.it` | 5.9s |
| 3 | `edilforniturepn` | Edilforniture | Porcia | `info@edilforniturepn.it` | 5s |
| 4 | `tecnicem` | Tecnicem S.r.l. | Milano | `info@tecnicem.it` | 5.2s |
| 5 | `demcoperture` | D.E.M. Coperture | Brembate di sopra | `info@demcoperture.it` | 9.6s |
| 6 | `clinicaodontoiatricamancini` | Clinica Mancini | Milano | `info@clinicaodontoiatricamancini.it` | 7.1s |
| 7 | `maliz` | Maliz | Rho | `e.sommaruga@maliz.it` | 8.5s |
| 8 | `cabpolidiagnostico` | Cab s.r.l.. | Arcore | `info@cabpolidiagnostico.it` | 7s |
| 9 | `gmeletech` | Gm Eletech Srl | Pian Camuno | `info@gmeletech.com` | 5.8s |
| 10 | `riparazionecasa` | Riparazione Casa . | Parma | `info@riparazionecasa.it` | 5.4s |

### 3.2 Step 2 Inviati (40 aziende · ordine cronologico)
| # | Slug | Azienda | Città | Email |
|---|---|---|---|---|
| 1 | `eti-plastic` | ETI Srl | Bologna | `commerciale@etisrl.com` |
| 2 | `plasgomma` | Plasgomma | Monza | `d.bernardini@plasgomma.com` |
| 3 | `stampaggiogomma` | Articoli tecnici in gomma | Monza | `sg@stampaggiogomma.it` |
| 4 | `plasteva` | Plasteva s.r.l. | Monza | `info@plasteva.com` |
| 5 | `rottalamiere` | Rotta Lamiere s.r.l. | Lecco | `info@rottalamieresrl.it` |
| 6 | `seab` | Seab | Bolzano | `info.sparkasse-arena@seab.bz.it` |
| 7 | `delloglio` | Dell'Oglio Lorenzo Srl | Monza | `info@delloglio.com` |
| 8 | `brianaimpianti` | Briana Impianti Srl | Milano | `ufficiotecnico@brianaimpianti.it` |
| 9 | `sacchettilucio` | Sacchetti Lucio e C. | Cesenatico | `ordini@sacchettilucio.it` |
| 10 | `fratelligiuliodori` | F.LLI. GIULIODORI | Appignano | `f.lligiuliodori@libero.it` |
| 11 | `commi` | Commi | Bergamo | `info@commisrl.it` |
| 12 | `tiger-coatings` | Powder Coating & Surface Finishing Solutions | Bergamo | `office@tiger-coatings.com` |
| 13 | `verniciaturabergamo` | V.I.B. srl | Bergamo | `info@bertocchiverniciature.it` |
| 14 | `mecme` | Mecme Srl | Vicenza | `info@mecme.it` |
| 15 | `ammaspa` | AMMA S.P.A. | Gazzo | `info@ammaspa.it` |
| 16 | `dallalba` | Officine dall'Alba | Santorso | `info@dallalba.it` |
| 17 | `elle-emme` | ELLE EMME S.r.l. | Villafranca Padovana | `info@elle-emme.com` |
| 18 | `magimexitalia` | Mts Italia S.r.l. | Monticello Conte Otto | `info@magimexitalia.com` |
| 19 | `vetrariaseriana` | Vetraria Seriana S.r.l. | Pedrengo | `info@vetrariaseriana.it` |
| 20 | `eliostenderozzano` | Elios Tende | Rozzano | `eliostende@pecimprese.it` |
| 21 | `quaresminitende` | Quaresmini Tende s.n.c. | Ospitaletto | `info@quaresminitende.it` |
| 22 | `sol-utions` | SOLUTIONS di Benetelli Alessio | Roè Volciano | `info@sol-utions.it` |
| 23 | `eurocarcarrellielevatori` | Euro Car Carrelli Elevatori | Brescia | `info@eurocarcarrelli.com` |
| 24 | `grupposelini` | Gruppo Selini S.p.A. | Brescia | `info@grupposelini.it` |
| 25 | `cidsrl` | C.I.D. Compagnia Italiana Deflettori | Bologna | `info@cidsrl.eu` |
| 26 | `vermec` | Ver | Lecco | `info@vermec.it` |
| 27 | `teodorispurghi` | Teodori Spurghi | Melzo | `info@teodorispurghi.it` |
| 28 | `giussanospurghi` | Giussano Spurghi | Giussano | `spurghigiussano@virgilio.it` |
| 29 | `kimya` | Kimya srl - Società Benefit | Modugno | `info@kimya.it` |
| 30 | `oro-blu` | Oro Blu | Bulgarograsso | `info@oro-blu.it` |
| 31 | `impresind` | Impresind | Milano | `impresind@impresind.it` |
| 32 | `climacento` | Climacento S.r.l. | Milano | `ufficiomanutenzione@climacento.it` |
| 33 | `gfaspirazioni` | G.F. Aspirazioni | Sommariva del Bosco | `commerciale@gfaspirazioni.it` |
| 34 | `ventilazionecasa` | VentilazioneCasa | Caerano di San Marco | `ufficio.tecnico@ventilazionecasa.it` |
| 35 | `sei-sicurezza` | SEI Sistemi di Sicurezza S.r.l. | Padova | `sei@sei-sicurezza.it` |
| 36 | `mgverniciaturesrl` | Innovea 2026. | Bergamo | `m.signorelli@mgverniciaturesrl.it` |
| 37 | `prometalravenna` | Prometal | Ravenna | `info@prometalravenna.it` |
| 38 | `verpol-srl` | Verpol S.r.l. | Bergamo | `info@verpol-srl.it` |
| 39 | `eredipianasrl` | Eredi Piana \| Verniciatura Industriale | Bergamo | `eredipiana1954@libero.it` |
| 40 | `metall` | Metall Brescia S.r.l. | Brescia | `info@metall.it` |

### 3.3 Step 3 Inviati (15 aziende)
`cazzinmassimo`, `ecosystempadova`, `milanesiplast`, `lavanderiabettoni`, `bilanceaffettatricimilano`, `newewelettric`, `check-solution`, `teknoalfa`, `eco2000`, `consar`, `aldomartelli`, `srnurbanlogistics`, `macchinepercucirebologna`, `mb-srl`, `combofer`.

### 3.4 Step 4 Breakup Inviati (15 aziende)
`veronafinestre`, `madainfissi`, `romimmobiliare`, `csmdiegoceliinfissi`, `tecnoart`, `gregishouse`, `falegnameriarota`, `leadupinstallatore`, `miglioritendetorino`, `bertolottolegno`, `leoneinfissisrl`, `offerta`, `starposa`, `futurhousevicenza`, `faccioserramenti`.

---

## 4. Azioni Correttive Consigliate

1. **Fix PEC sul dominio in `isHardBlockedEmail`** (`src/lib/scoutService.ts`): estendere il blocco a `/(^|\.)pec|pecimprese|legalmail|postecert|arubapec/i.test(domainPart)` e spostare `eliostenderozzano` in `INVALID_TICKET_INBOX`.
2. **Espansione keyword Step 1** (`scripts/daily-outbound-automation.mjs`): ampliare `B2B_KEYWORD_POOL` o generare combinazioni dinamiche `settore × provincia` così da raggiungere stabilmente i `35` Step 1 giornalieri.
3. **Affidabilità script & sync** (`scripts/daily-outbound-automation.mjs`):
   - aggiungere `generateExcelCrm({ syncNotion: false })` anche nei loop Step 3 e Step 4;
   - verificare `res.status === 0` sul comando `vercel --prod --yes` invece di stampare successo incondizionato (e/o rieseguire `vercel login`).
4. **Pulizia dati**: rimuovere i `4` duplicati `NEW` (`futuraserramenti`, `gitiessecarpenterie`, `nsoft`, `serramentitreviso`), pulire la punteggiatura residua sui nomi azienda in fase di scraping e rimuovere la cartella orfana `public/leads/ge-snc/`.
