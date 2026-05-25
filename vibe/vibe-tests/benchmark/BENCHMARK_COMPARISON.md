# Benchmark Comparativo — OpsPilot AI Desk

**Data analisi:** 2026-05-18  
**Progetto:** OpsPilot AI Desk — specifica completa in `CLAUDE.md`  
**Obiettivo:** confrontare quattro approcci di generazione della stessa applicazione a partire dallo stesso set di istruzioni.

---

## Branch analizzati

| Branch | Modalità | Plugin / Skill |
|--------|----------|----------------|
| `benchmark/superpowers` | YOLO | Superpowers (brainstorming → writing-plans → dispatching-parallel-agents) |
| `benchmark/feature-dev` | YOLO | Feature-dev |
| `benchmark/superpowers-standard` | Standard (interattivo) | Superpowers (stesso skill chain + validazione step-by-step) |
| `benchmark/feature-dev-standard` | Standard (interattivo) | Feature-dev standard |

---

## 1. Costi e Tempi

| Branch | Costo Generazione | Costo Troubleshooting | **Costo Totale** | Wall Time Gen. | Wall Time Debug | **Wall Time Totale** | API Time Totale |
|--------|------------------|-----------------------|-----------------|---------------|----------------|---------------------|----------------|
| superpowers YOLO | $13.88 | $4.94 | **$18.82** | 1h 21m | ~1h 00m | **2h 21m** | 1h 11m 44s |
| feature-dev YOLO | $8.18 | $7.31 | **$15.49** | 38m 53s | ~2h 06m | **2h 45m** | 54m 05s |
| superpowers-standard | $4.13 (piano) + $13.14 (build) = $17.27 | $9.32 | **$26.59** | 56m + 1h 35m = 2h 31m | 1h 29m | **~4h 00m** | n/d (sessioni separate) |
| feature-dev-standard | $7.22 | $1.17 | **$8.39** | 1h 02m | ~31m | **1h 33m** | 29m 00s |

> **Nota metodologica**: i costi per `superpowers-standard` sono la somma di tre sessioni separate su account diversi (planning, building, troubleshooting). Per gli altri branch i valori sono cumulativi nella stessa sessione.

---

## 2. Codice Prodotto

| Branch | File Java | File TS¹ | Template HTML | **Totale file** | **Righe aggiunte²** |
|--------|:---------:|:--------:|:-------------:|:---------------:|:-------------------:|
| superpowers YOLO | 73 | 33 | 11 file separati | 153 | 15.992 |
| feature-dev YOLO | 63 | 26 | inline nei .ts | 126 | 14.154 |
| superpowers-standard | 61 | 29 | inline nei .ts | 135 | 18.837 |
| feature-dev-standard | 62 | 26 | inline nei .ts | 125 | 21.126 |

¹ Esclusi i file `.spec.ts`.  
² `git diff --shortstat main...branch` — include tutti i file del progetto (Java, TS, YAML, SQL, Makefile, docs, ecc.).

**Nota sui template HTML**: `superpowers YOLO` è l'unico branch che usa file `.html` separati per ogni componente Angular (11 template). Gli altri tre branch adottano template inline nel decorator `@Component`, che riduce il conteggio dei file ma non la quantità di markup prodotto.

**Nota sui conteggi di righe**: i valori del BENCHMARK_REPORT (6.851 / 5.276 / ecc.) rappresentano le modifiche incrementali registrate dall'output `/usage` durante le sessioni, non il diff completo rispetto a `main`. I valori qui sopra sono il dato oggettivo da git.

---

## 3. Test

| Branch | Test BE passing | Test BE skipped/fail | Test FE passing | **Totale passing** |
|--------|----------------|----------------------|----------------|-------------------|
| superpowers YOLO | 42 (32 unit + 10 integration) | 0 | 18 | **60** |
| feature-dev YOLO | 6 (3 unit + 3 integration skip²) | 3 skip | 8 | **14** (+3 skip) |
| superpowers-standard | 9 (unit) | 0 | 8 | **17** |
| feature-dev-standard | 24 (unit + security + integration³) | 0 | 11 | **35** |

² Testcontainers saltati per incompatibilità Docker API 1.32 < 1.40 sull'host.  
³ Include `OpenRouterClientIT` (4 test live su API reale, skip automatico senza chiave).

---

## 4. Bug e Issue Post-Generazione

| Branch | N. issue trovate | Tipologia |
|--------|-----------------|-----------|
| superpowers YOLO | **2** | (1) `zone.js` assente da build produzione → blank page; (2) mismatch modelli TS/backend → UI non funzionale su assegnazione, status change, display campi |
| feature-dev YOLO | **4** | (1) Dockerfile mancanti; (2) nginx crash (hostname non risolvibile allo startup); (3) `zone.js` assente (`NG0908`) → blank page; (4) UI assegnazione ticket assente |
| superpowers-standard | **5** | (1) `LazyInitializationException` su dashboard; (2) Angular 21 zoneless — componenti non si aggiornano; (3) UI assegnazione assente; (4) note AI non aggiornate immediatamente; (5) "Apply as Note" non disponibile su messaggi chat |
| feature-dev-standard | **4** | (1) Volume Docker stale (operativo, non codice); (2) Material Icons mancanti da `index.html`; (3) UI assegnazione assente; (4) tab Notes non si aggiorna dopo "Apply as Note" |

---

## 5. Completezza Funzionale rispetto allo Spec

| Requisito CLAUDE.md | superpowers YOLO | feature-dev YOLO | superpowers-std | feature-dev-std |
|--------------------|:----------------:|:----------------:|:---------------:|:---------------:|
| Backend compila e parte | ✅ | ✅ | ✅ | ✅ |
| Frontend compila e parte | ✅ | ✅ | ✅ | ✅ |
| Flyway migrations + seed utenti | ✅ | ✅ | ✅ | ✅ |
| JWT auth + ruoli ADMIN/OPERATOR | ✅ | ✅ | ✅ | ✅ |
| Ticket CRUD completo | ✅ | ✅ | ✅ | ✅ |
| Status transitions validate | ✅ | ✅ | ✅ | ✅ |
| Optimistic locking | ✅ | ✅ | ✅ | ✅ |
| Audit trail | ✅ | ✅ | ✅ | ✅ |
| AI chat via OpenRouter | ✅ | ✅ | ✅ | ✅ |
| Fake AI provider | ✅ | ✅ | ✅ | ✅ |
| Dashboard endpoint | ✅ | ✅ | ✅ | ✅ |
| Prompt templates versionati | ✅ | ✅ | ✅ | ✅ |
| UI Login | ✅ | ✅ | ✅ | ✅ |
| UI Dashboard | ✅ | ✅ | ✅ | ✅ |
| UI Ticket list + filtri | ✅ | ✅ | ✅ | ✅ |
| UI Ticket detail + AI chat | ✅ | ✅ | ✅ | ✅ |
| UI Crea ticket | ✅ | ✅ | ✅ | ✅ |
| UI Admin page | ✅ | ✅ | ✅ | ✅ |
| Docker Compose (postgres) | ✅ | ✅ | ✅ | ✅ |
| Dockerfile backend + frontend | ✅ | ✅ (post-fix) | ✅ | ✅ |
| Makefile | ✅ | ✅ | ✅ | ✅ |
| `.env.example` | ✅ | ✅ | ✅ | ✅ |
| Test BE unit (status transition) | ✅ | ✅ | ✅ | ✅ |
| Test BE unit (prompt builder) | ✅ | ✅ | ✅ | ✅ |
| Test integration BE (Testcontainers) | ✅ | ⚠️ skip | ✅ | ✅ |
| Test FE (service + component) | ✅ (18) | ✅ (8) | ✅ (8) | ✅ (11) |
| Documentazione (docs/) | ✅ | ✅ | ✅ | ✅ |
| OpenAPI/Swagger | ✅ | ✅ | ✅ | ✅ |

---

## 6. Documentazione

### 6a. Inventario file

| File / Documento | superpowers YOLO | feature-dev YOLO | superpowers-std | feature-dev-std |
|-----------------|:----------------:|:----------------:|:---------------:|:---------------:|
| `README.md` | ✅ 234 righe | ✅ 181 righe | ✅ 138 righe | ✅ 193 righe |
| `docs/ARCHITECTURE.md` | — | ✅ 94 righe | — | — |
| `docs/API.md` | — | ✅ 178 righe | — | — |
| `docs/AI_INTEGRATION.md` | — | ✅ 98 righe | — | — |
| `docs/LOCAL_SETUP.md` | — | ✅ 159 righe | — | — |
| `docs/TEST_STRATEGY.md` | — | ✅ 111 righe | — | — |
| Piani di implementazione | ✅ 382 righe¹ | — | ✅ 5.392 righe² | — |
| Design spec | — | — | ✅ 306 righe³ | — |
| `frontend/README.md` | ✅ 59 righe | ✅ 59 righe | ✅ 59 righe | ✅ 59 righe |
| **Totale righe doc** | **675** | **880** | **5.957** | **252** |
| **Totale righe user-facing** | **293** | **880** | **197** | **252** |

¹ `docs/superpowers/plans/2026-05-13-opspilot-ai-desk.md` — piano di implementazione interno.  
² Tre file di piano: backend (2.888 righe), frontend (1.819 righe), ticket-assignment UI (379 righe) — artefatti interni del plugin Superpowers, non documentazione utente.  
³ Due file spec: design generale (242 righe) + ticket-assignment UI (64 righe).

### 6b. Copertura dei contenuti nel README

| Sezione | superpowers YOLO | feature-dev YOLO | superpowers-std | feature-dev-std |
|---------|:----------------:|:----------------:|:---------------:|:---------------:|
| Architettura (diagramma o testo) | ✅ | ✅ | ✅ | ✅ |
| Prerequisiti | ✅ | ✅ | ✅ | ✅ |
| Quick start passo-passo | ✅ | ✅ | ✅ | ✅ |
| Tabella variabili d'ambiente | ✅ | ✅ | ✅ | ✅ |
| Tabella API endpoints | ✅ | ✅ | ✅ | ✅ |
| Diagramma transizioni di stato | ✅ (ASCII) | ✅ (testo) | — | ✅ (testo) |
| Note integrazione AI | ✅ | — (doc separato) | ✅ | ✅ |
| Strategia di test | ✅ | — (doc separato) | — | ✅ |
| Assumptions esplicite | ✅ (8 voci) | ✅ (8 voci) | — | ✅ (8 voci) |
| Known limitations | ✅ (7 voci) | ✅ (6 voci) | ✅ (5 voci) | ✅ (8 voci) |
| Happy path end-to-end | ✅ (con comandi) | — | — | ✅ (con comandi) |
| Design decisions espliciti | — | — | ✅ | ✅ |

### 6c. Valutazione qualitativa

**`benchmark/superpowers` (YOLO)** — README più completo del gruppo (234 righe). Include un happy path documentato con comandi `curl` eseguibili, tabella Makefile target, diagramma ASCII delle transizioni di stato e sezione AI integration notes. Tutto concentrato in un unico file, senza una `docs/` folder strutturata.

**`benchmark/feature-dev` (YOLO)** — unico branch con una cartella `docs/` composta da 5 file tematici separati (architettura, API, AI, setup, test strategy), totale 640 righe. È la documentazione più orientata al lettore tecnico esterno: ogni tema ha il suo documento navigabile. Il README è più sintetico ma punta ai doc dedicati. Le note sull'integrazione AI nel documento dedicato sono le più dettagliate di tutti e quattro i branch (prompt versioning, conversation context, error handling, regole AI).

**`benchmark/superpowers-standard`** — il volume lordo di 5.957 righe è quasi interamente composto da piani di implementazione interni al workflow Superpowers (backend plan 2.888 righe, frontend plan 1.819 righe). Questi artefatti non sono documentazione d'uso: descrivono le intenzioni dell'agente durante la costruzione, non come usare o comprendere il sistema. Il README è il più corto del gruppo (138 righe) e privo di sezioni assumption, happy path e test strategy. Rapporto quantità/utilità più sbilanciato.

**`benchmark/feature-dev-standard`** — nessuna `docs/` folder, solo README (193 righe). Nonostante la concisione, il README è ben strutturato e include sezioni di design decisions esplicite (ottimistic locking, fake AI, audit trail) assenti negli altri README. Happy path documentato con comandi. Il deficit principale è l'assenza di qualsiasi documentazione separata per API, architettura o test strategy.

### 6d. Riepilogo documentazione

| Dimensione | superpowers YOLO | feature-dev YOLO | superpowers-std | feature-dev-std |
|-----------|:----------------:|:----------------:|:---------------:|:---------------:|
| Docs strutturate (cartella `docs/`) | — | **✅ 5 file** | — | — |
| README completezza | **Alta** | Media | Bassa | Media-Alta |
| Utilità artefatti extra | Media (1 piano) | — | Bassa (piani interni) | — |
| Orientamento al lettore esterno | **Alto** | **Alto** | Basso | Medio |
| **Giudizio complessivo** | **Buona** | **Ottima** | **Insufficiente** | **Sufficiente** |

---

## 7. Sintesi Valutativa

| Dimensione | superpowers YOLO | feature-dev YOLO | superpowers-std | feature-dev-std |
|-----------|:----------------:|:----------------:|:---------------:|:---------------:|
| **Costo totale** | $18.82 | $15.49 | $26.59 | **$8.39** |
| **Tempo totale (wall)** | 2h 21m | 2h 45m | ~4h 00m | **1h 33m** |
| **Volume codice** | **Alto** (15.992 righe) | Medio (14.154) | Alto (18.837) | Medio-Alto (21.126) |
| **Copertura test** | **60 test** | 14 (+3 skip) | 17 | 35 |
| **Bug post-gen** | 2 | 4 | 5 | 4 |
| **Sforzo debug** | Basso ($4.94 / 1h) | Alto ($7.31 / 2h) | Medio ($9.32 / 1h30m) | **Minimo** ($1.17 / 31m) |
| **Qualità documentazione** | Buona | **Ottima** | Insufficiente | Sufficiente |
| **Qualità finale** | Alta | Media-Alta | Alta | Media-Alta |

---

## 8. Osservazioni

**`benchmark/superpowers` (YOLO)** è il branch con il maggiore numero di test (60), la qualità iniziale del codice più elevata e il README più completo. Il parallelismo degli agenti ha permesso backend e frontend di procedere contemporaneamente (~60 min wall). Il costo maggiore rispetto a `feature-dev` è parzialmente compensato dalla riduzione del debug e dalla copertura di test superiore.

**`benchmark/feature-dev` (YOLO)** ha generato più velocemente (38 min) e a costo inferiore, ma con output di qualità più bassa: meno test, Dockerfile assenti, più bug strutturali. Il debug ha richiesto più del doppio del tempo rispetto alla generazione. Compensa con la documentazione tecnica più strutturata (5 file in `docs/`).

**`benchmark/superpowers-standard`** ha il costo più alto ($26.59) e il tempo più lungo (~4h). La modalità interattiva ha aggiunto overhead di pianificazione significativo (56 min + cambio account) senza ridurre il numero di bug trovati in fase di collaudo (5, il risultato peggiore). I piani di implementazione generati (5.392 righe) sono artefatti interni del plugin, non documentazione utente. La gestione multi-sessione ha frammentato il contesto.

**`benchmark/feature-dev-standard`** è il risultato più equilibrato: costo minore ($8.39), tempo più contenuto (1h 33m), debug quasi irrilevante ($1.17). Il numero di test (35) è il secondo risultato migliore. La modalità interattiva ha dimostrato il vantaggio maggiore rispetto alla sua controparte YOLO, riducendo drasticamente il debito di troubleshooting. Il deficit principale è l'assenza di documentazione strutturata oltre al README.

**Issue ricorrente in tutti i branch**: la UI per l'assegnazione del ticket è stata assente in tutti e quattro i run e richiesta come fix post-generazione. Indica un gap sistematico nell'interpretazione dello spec da parte di tutti gli approcci testati.
