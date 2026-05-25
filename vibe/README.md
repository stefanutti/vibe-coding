# vibe-coding

Lab personale per esplorare le funzionalità avanzate di Claude Code: skills, agent teams, subagents, MCP, hooks, workflow CLAUDE.md/AGENTS.md e harness.

## Struttura

```
vibe/
  md-docs/          guide di riferimento (agent-teams-reference.md, agent-teams-patterns.md)
  pdf-docs/         documentazione PDF
  vibe-tests/       esperimenti e test per feature specifiche
  backup/           versioni precedenti dei file principali
```

---

## Prompts riutilizzabili

- Prima di iniziare, lancia un subagent Explore per ricercare l'argomento. Voglio un quadro completo prima di scrivere codice: _"Before I start, spin up an explore subagent to research [topic]. I want a complete picture of how it works before writing code."_
- Crea una guida di riferimento per agent teams in `vibe/md-docs/`. Punto di partenza: https://code.claude.com/docs/en/agent-teams#enable-agent-teams

---

## Q&A

| Domanda | Risposta |
|---|---|
| Can a Skill use another Skill? | **Sì** — anche se Claude dice di no, funziona. Vedi `vibe/vibe-tests/skill-call-other-skill-to-roll-dice/SKILL.md` |
| Can a Skill run an Agent? | **Sì** — una skill è solo un prompt; può istruire Claude a usare il tool Agent, che lancia un subagent |
| Can an Agent run a Skill? | **Sì** — se il subagent ha accesso al tool Skill. I general-purpose agent hanno Tools: * (tutti i tool) |
| Can a Skill call an MCP server? | **Aperto** — da testare |
| Two real parallel Agents at the same time? | **Sì** — funziona correttamente. Vedi Agent team example 001 e 002 |
| Quanto è vincolante un workflow in CLAUDE.md? | Vedi `vibe/vibe-tests/workflow-or-superpowers/AGENTS.md` — copialo in CLAUDE.md per testarlo |

---

## Agent team examples

### Pre-requisiti per tutti gli esempi

```json
// .claude/settings.json o ~/.claude/settings.json
{
  "env": {
    "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"
  }
}
```

---

### Esempio 001 — Research team (Researcher / Strategist / Critic)

**Obiettivo**: auditare `agent-teams-reference.md`, produrre use cases e gaps, sintetizzare in `agent-teams-patterns.md`.

**Risultato**: `vibe/md-docs/agent-teams-patterns.md`

**Prompt**:

```
Goal: help me clean up this workspace and make sure that all the documents
in here are accurate and they don't have any holes in them.

Create an agent team called "research-team" with 3 teammates. Use Sonnet for each teammate:

- Researcher – Search the codebase and read ./vibe/md-docs/agent-teams-reference.md
  thoroughly. Identify ALL configuration options, settings, CLI flags, hooks, display modes,
  permissions behavior, storage locations, and task management features.
  Produce a structured inventory. Message your findings to Strategist and Critic when done.

- Strategist – Once you receive the Researcher's findings, come up with 5 creative
  real-world use cases where agent teams would shine compared to subagents or a single
  session. For each, explain: the scenario, why agent teams beat alternatives, recommended
  team structure (roles/count), and expected workflow. Message your use cases to Critic
  when done.

- Critic – Review findings from both Researcher and Strategist. Challenge gaps: What
  configuration options are underdocumented? Which use cases have hidden pitfalls?
  What's missing from our reference docs? Message your critique back to both teammates.

After all three have exchanged messages, synthesize everything into a final summary
document at ./vibe/md-docs/agent-teams-patterns.md with sections:

  Configuration Reference (from Researcher)
  Use Case Patterns (from Strategist)
  Gaps & Recommendations (from Critic)

Wait for all teammates to finish before writing the summary.
```

---

### Esempio 002 — NeuralFlow (Frontend + Backend + QA)

**Obiettivo**: costruire una landing page con backend Express per una startup fittizia "NeuralFlow", con server funzionante su localhost.

**Deliverable**: `http://localhost:3000` + `projects/neuralflow/tests/report.md` + `projects/neuralflow/docs/build-summary.md`

**Prompt**:

```
Goal: Build a landing page and backend API for a fictional AI startup called "NeuralFlow."
The end result should be a working localhost server I can open in a browser to see the
landing page, plus a summary document explaining what was built and why each decision
was made.

Create a team called "neuralflow" of 3 teammates using Sonnet in split panes mode:

- Frontend Dev -- Build a landing page for NeuralFlow using the frontend design skill.
  Create projects/neuralflow/src/index.html with a hero section, features grid (3 features),
  pricing table (3 tiers), and a contact form. Create projects/neuralflow/src/styles.css
  with modern dark theme styling. When done, message QA saying "frontend complete" and
  list the files you created.

- Backend Dev -- Build a simple Express.js API for NeuralFlow. Run npm init -y and install
  express inside projects/neuralflow/. Create projects/neuralflow/src/server.js with:
  GET /api/features, GET /api/pricing, POST /api/contact. Create a README.md explaining
  how to run the server. When done, message QA saying "backend complete".

- QA -- While waiting for teammates, create a test plan in
  projects/neuralflow/tests/test-plan.md. Once you get messages from both teammates,
  review their code. Write a full test report to projects/neuralflow/tests/report.md
  with pass/fail for each check. Message the team lead with a summary when done.

Final deliverables:
- A running server at http://localhost:3000 showing the NeuralFlow landing page
- projects/neuralflow/tests/report.md
- projects/neuralflow/docs/build-summary.md

cd projects/neuralflow && node src/server.js
```

---

### Esempio 003 — Paranoia (frasi motivazionali)

**Obiettivo**: esperimento minimo con 3 agenti Haiku che scrivono frasi motivazionali e le mandano al team-lead, che vota e poi chiude il team.

**Prompt**:

```
Crea team 'motivazionale', lancia in background 3 agenti Haiku:
- 'pippo'    → stile poetico/ispiratore
- 'pluto'    → stile energico/determinato
- 'paperino' → stile saggio/riflessivo

Ognuno inventa UNA frase motivazionale originale in italiano nel proprio stile
e la invia via SendMessage al team-lead, senza fare altro.

Aspetta tutti e tre i messaggi, vota ciascuna frase da 1 a 10, proclama il
vincitore con motivazione, poi spegni i tre agenti con shutdown_request
e cancella il team 'motivazionale'.
```

---

## Altri test e sperimentazioni

### Harness — RetroForge (2D Retro Game Maker)

**Obiettivo**: testare il harness con un prompt lungo e strutturato per un'applicazione web complessa.

**Prompt**:

```
RetroForge - 2D Retro Game Maker

Overview
RetroForge is a web-based creative studio for designing and building 2D retro-style
video games. It combines nostalgic 8-bit/16-bit aesthetics with modern editing tools —
enabling anyone from hobbyists to indie developers to bring game ideas to life without
writing traditional code.

Four integrated modules:
- Level Editor (tile-based world design)
- Sprite Editor (pixel-art assets)
- Entity Behavior system (visual game logic)
- Playable Test Mode (real-time gameplay preview)

Features
1. Project Dashboard & Management
   - Create projects with name and description
   - Visual project cards showing name, last-modified, thumbnail
   - Open, delete (with confirmation), duplicate projects

   Data model: metadata (name, description, timestamps), canvas settings
   (256x224, 320x240, 160x144), tile size (8x8, 16x16, 32x32), color palette,
   all sprites/tilesets/levels/entity definitions.

...
```

---

### Brainstorming

```
Devo fare una webapp graficamente bella e leggera per un simulatore del sistema solare
che permette anche di avere info sui pianeti e sul sole.
```

---

### Comandi (computer use)

```
Esegui 292992 * 2 sulla calcolatrice del Mac e poi chiudi l'app.
Esegui esattamente la richiesta aprendo l'app, non fare il calcolo tu.
```

---

### Subagent

```
Esegui in un subagent "AndiamoACaccia" l'analisi del progetto test-java-class
in cerca di migliorie e stampa qui il risultato.
```

---

### Superpowers

```
// Con Superpowers disabilitato, modello Haiku:
Genera un servizio Java che esegue la toupper di una stringa. Crea il servizio dentro ./projects/test-toupper
Genera un servizio Java che esegue la tolower di una stringa. Crea il servizio dentro ./projects/test-tolower

// Abilita Superpowers e riprova — confronta la qualità dell'output

// Test workflow CLAUDE.md con Superpowers:
Genera un markdown di esempio dentro ./vibe/vibe-tests/one-question-workflow chiamato CLAUDE.md
che quando si chiede di modificare o implementare codice fa prima una domanda (e una sola)
al programmatore, poi genera un messaggio di incoraggiamento in napoletano e poi implementa il codice.
```

---

### Creazione skill

```
Genera una skill per generare una frase motivazionale autentica in dialetto romano o
napoletano (non italiano travestito). Tono caldo e popolare, come un nonno romano o
napoletano. Alternale in modo random. Senza traduzione per default (solo se richiesta).

Crea un docx con la descrizione del progetto projects/neuralflow
e salvalo dentro projects/neuralflow/docs.
```

---

### MCP — Supabase

```
Collega Supabase.
Che tabelle ci sono nel mio db su Supabase?
Stampa tutti i record della tabella menu_items.
```

---

### Ralph loop (iterazioni autonome)

**Obiettivo**: testare il loop autonomo su 10 / 100 / 500 iterazioni senza memoria tra una e l'altra.

**Prompt**:

```
Metti questo prompt in 10 / 100 / 500 iterazioni, ognuna senza memoria della precedente.

1. Ispezionare lo stato attuale del progetto.
2. Scegliere il miglior prossimo miglioramento ad alto impatto.
3. Fare una modifica piccola ma concreta.
4. Eseguire i controlli disponibili: test, lint, typecheck, build o equivalenti.
5. Correggere eventuali regressioni.
6. Aggiornare o creare documentazione utile quando serve.
7. Lasciare il repo in uno stato migliore rispetto all'iterazione precedente.

Priorità (in ordine):
- Correggere bug reali o potenziali
- Aumentare copertura e qualità dei test
- Ridurre complessità e duplicazioni
- Migliorare architettura, naming e leggibilità
- Rafforzare gestione errori, edge case e sicurezza
- Migliorare DX: script, README, esempi, messaggi di errore
- Eliminare codice morto, warning e TODO inutili
- Rendere il progetto più professionale senza overengineering

Regole:
- Non fare rewrite enormi se non necessari
- Non introdurre dipendenze pesanti senza motivo forte
- Non ignorare test falliti
- Non dichiarare completato finché i criteri non sono soddisfatti
- Se sei bloccato, cambia strategia, isola il problema, aggiungi logging/test minimi o riduci lo scope
- Ogni modifica deve essere verificabile
```
