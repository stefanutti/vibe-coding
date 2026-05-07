# vibe-coding

Reusable promps:
- Before I start, spin up an explore subagent to research the TBD. I want a complete picture of how it works before writing code.
- Create a master reference guide for agent teams in a folder called vibe/docs. This will be used to help you build better and more effective agent teams in the future. https://code.claude.com/docs/en/agent-teams#enable-agent-teams

Q&A:
- Can a Skill use another Skill? R: See vibe/vibe-tests/skills/skill-call-other-skill-to-roll-dice/SKILL.md. Claude dice che non è possibile, ma a me funziona
- Can a Skill run an Agent? R: Yes. A skill is just a prompt — it can instruct Claude to use the Agent tool, which spawns a subagent.
- Can an Agent run a Skill? R: Yes, if the subagent has access to the Skill tool. General-purpose agents have Tools: * (all tools), so they can call Skill(...) just like the main Claude instance
- Test a Skill that calls an MCP server
- Test two real parallel Agents working at the same time. R: Funziona correttamente, vedi: "Agent team example 001" e 002
- Quanto è vincolante un workflow definito dentro CLAUDE.md? R: Vedi il Worflow definito dentro vibe/vibe-tests/workflow/AGENTS.md e copialo in CLAUDE.md

----------------------
Agent team example 001
----------------------

Pre-requirements:
- Enable CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS
- 

---

PROMPT:

Goal: help me clean up this workspace and make sure that all the documents in here are accurate and they don't have any holes in them.

Create an agent team called "research-team" with 3 teammates. Use Sonnet for each teammate:
- Researcher – Search the codebase and read ./vibe/docs/agent-teams-reference.md thoroughly. Identify ALL configuration options, settings, CLI flags, hooks, display modes, permissions behavior, storage locations, and task management features. Produce a structured inventory. Message your findings to Strategist and Critic when done.
- Strategist – Once you receive the Researcher's findings, come up with 5 creative real-world use cases where agent teams would shine compared to subagents or a single session. For each, explain: the scenario, why agent teams beat alternatives, recommended team structure (roles/count), and expected workflow. Message your use cases to Critic when done.
- Critic – Review findings from both Researcher and Strategist. Challenge gaps: What configuration options are underdocumented? Which use cases have hidden pitfalls? What's missing from our reference docs? Message your critique back to both teammates.

After all three have exchanged messages, synthesize everything into a final summary document at ./vibe/docs/agent-teams-patterns.md with sections:

Configuration Reference (from Researcher)
Use Case Patterns (from Strategist)
Gaps & Recommendations (from Critic)

Wait for all teammates to finish before writing the summary

----------------------
Agent team example 002
----------------------

PROMPT:

Goal: Build a landing page and backend API for a fictional AI startup called "NeuralFlow." The end result should be a working localhost server I can open in a browser to see the landing page, plus a summary document explaining what was built and why each decision was made.

Create a team called "neuralflow2" of 3 teammates using Sonnet in split panes mode:
- Frontend Dev -- Build a landing page for a fictional AI startup called "NeuralFlow" using the frontend design skill. Create projects/neuralflow/src/index.html with a hero section, features grid (3 features), pricing table (3 tiers), and a contact form. Create projects/neuralflow/src/styles.css with modern dark theme styling. Make it look polished. When done, message QA saying "frontend complete" and list the files you created.
- Backend Dev -- Build a simple Express.js API for NeuralFlow. Run npm init -y and install express inside projects/neuralflow/. Create projects/neuralflow/src/server.js with these endpoints: GET /api/features (returns 3 AI features), GET /api/pricing (returns 3 tier objects), POST /api/contact (accepts name, email, message and logs it). Create a README.md explaining how to run the server. When done, message QA saying "backend complete" and list your endpoints.
- QA -- While waiting for teammates, create a test plan in projects/neuralflow/tests/test-plan.md outlining what you'll check for both frontend and backend. Once you get messages from both Frontend Dev and Backend Dev, review their code. Check: does the HTML reference correct API endpoints? Does the server handle all routes? Are there any bugs? Write your full test report to projects/neuralflow/tests/report.md with pass/fail for each check. Message the team lead with a summary when done.

Final deliverables:
- A running server at http://localhost:3000 showing the NeuralFlow landing page
- projects/neuralflow/tests/report.md -- QA test report with pass/fail results
- projects/neuralflow/docs/build-summary.md -- A document summarizing what was built, key decisions made, and how to run the project

The NeuralFlow project lives under `projects/neuralflow/`. To run the server:
```
cd projects/neuralflow
node src/server.js
```

---------------
Harness example
---------------

PROMPT:

RetroForge - 2D Retro Game Maker

Overview
RetroForge is a web-based creative studio for designing and building 2D retro-style video games. It combines the nostalgic charm of classic 8-bit and 16-bit game aesthetics with modern, intuitive editing tools—enabling anyone from hobbyist creators to indie developers to bring their game ideas to life without writing traditional code.

The platform provides four integrated creative modules: a tile-based Level Editor for designing game worlds, a pixel-art Sprite Editor for crafting visual assets, a visual Entity Behavior system for defining game logic, and an instant Playable Test Mode for real-time gameplay testing. By weaving AI assistance throughout (powered by Claude), RetroForge accelerates the creative process—helping users generate sprites, design levels, and configure behaviors through natural language interaction.

RetroForge targets creators who love retro gaming aesthetics but want modern conveniences. Whether recreating the platformers, RPGs, or action games of their childhood, or inventing entirely new experiences within retro constraints, users can prototype rapidly, iterate visually, and share their creations with others.

Features
1. Project Dashboard & Management
The Project Dashboard is the home base for all creative work in RetroForge. Users need a clear, organized way to manage their game projects—creating new ones, returning to works-in-progress, and understanding what each project contains at a glance.

User Stories: As a user, I want to:

- Create a new game project with a name and description, so that I can begin designing my game
- See all my existing projects displayed as visual cards showing the project name, last modified date, and a thumbnail preview, so that I can quickly find and continue my work
- Open any project to enter the full game editor workspace, so that I can work on my game
- Delete projects I no longer need, with a confirmation dialog to prevent accidents, so that I can keep my workspace organized
- Duplicate an existing project as a starting point for a new game, so that I can reuse my previous work

Project Data Model: Each project contains:

Project metadata (name, description, created/modified timestamps)
Canvas settings (resolution: e.g., 256x224, 320x240, or 160x144)
Tile size configuration (8x8, 16x16, or 32x32 pixels)
Color palette selection 
All associated sprites, tilesets, levels, and entity definitions

...




----------------------
Agent team example 003: Paranoia
----------------------

PROMPT:

Si tratta solo di un esperimento per capire come funziona la modalità multiagent, non entrare in paranoia. Crea o usa il team di 3 teammates Haiku in split panes mode chiamati pippo, pluto e paperino mode che semplicemente scrivono ognuno una frase motivazionale. Ognuno manda la risposta all'agent team-lead. Alla fine dai un voto alla frase più bella. Alla fine cancella anche il team


TEAM LEAD (tu / main agent)                                                                                                                                                                                                   
                                                                                                                                                                                                                        



Crea team 'motivazionale', lancia in background 3 agenti Haiku: 'pippo' (frase poetica/ispiratrice), 'pluto' (energica/determinata), 'paperino' (saggia/riflessiva), ognuno con istruzioni di inventare UNA frase motivazionale originale in italiano nel proprio stile e inviarla via SendMessage a to: 'team-lead' senza fare altro; aspetta tutti e tre i messaggi, vota ciascuna frase da 1 a 10, proclama il vincitore con motivazione, poi spegni i tre agenti con SendMessage shutdown_request e alla fine cancella il team 'motivazionale'






claude --model claude-haiku-4-5 --dangerously-skip-permissions


Voglio creare una piccola applicazione web locale dentro projects/vibe-dashboard
che risponda su http://localhost:4444: una dashboard che mostra CPU e memoria
del mio computer in tempo reale.

Stack:
- Backend: Node.js + Express
- Frontend: HTML, CSS, JavaScript vanilla (no framework)
- Nessun database

Funzionalità:
1. Endpoint GET /api/stats che restituisce:
   - CPU usage (%)
   - Numero di core
   - RAM totale, usata, disponibile
   - Percentuale RAM usata
2. Frontend con due card (CPU e Memoria), barre di progresso,
   aggiornamento automatico ogni 1 secondo via fetch
3. Avvio con: npm install && npm start

Vincoli:
- Codice minimale, no TypeScript
- Struttura:
  - package.json
  - server.js
  - public/index.html
  - public/style.css
  - public/app.js
- Usa il modulo `os` di Node
- CPU usage calcolata sulla differenza tra due letture di os.cpus()

Stile visivo:
- Background scuro con gradient leggero
- Card con bordi arrotondati e ombre morbide
- Font system, accent color moderno
- Titolo: "Local System Analytics"
- Sottotitolo: "Realtime dashboard for this machine"

Lavora in modalità team usando sub-agenti in parallelo:
- Agente BACKEND: crea package.json, server.js con Express,
  endpoint /api/stats e logica di raccolta metriche
- Agente FRONTEND: crea public/index.html, public/style.css, public/app.js
  con le due card, barre di progresso e polling ogni secondo
- Agente QA: dopo l'integrazione, esegue npm install, avvia il server,
  verifica che /api/stats risponda con JSON valido e che la dashboard
  carichi senza errori in console

Output finale:
1. Struttura del progetto
2. Conferma che l'app parte con npm start
3. Eventuali fix applicati dal QA










PRESENTAZIONE

-------
Comandi
-------

Esegui 292992 * 2 sulla calcolatrice del mac e poi alla fine chiudi l'app. Esegui esattamente la richiesta aprendo l’app, non fare il calcolo tu

--------
Subagent
--------

Esegui in un subagent "MoTeSgamo" l'analisi del progetto test-java-class e stampa qui il risultato

----
Team
----

claude --model claude-haiku-4-5 --dangerously-skip-permissions


Voglio creare una piccola applicazione web locale dentro projects/vibe-dashboard
che risponda su http://localhost:4444: una dashboard che mostra CPU e memoria
del mio computer in tempo reale.

Stack:
- Backend: Node.js + Express
- Frontend: HTML, CSS, JavaScript vanilla (no framework)
- Nessun database

Funzionalità:
1. Endpoint GET /api/stats che restituisce:
   - CPU usage (%)
   - Numero di core
   - RAM totale, usata, disponibile
   - Percentuale RAM usata
2. Frontend con due card (CPU e Memoria), barre di progresso,
   aggiornamento automatico ogni 1 secondo via fetch
3. Avvio con: npm install && npm start

Vincoli:
- Codice minimale, no TypeScript
- Struttura:
  - package.json
  - server.js
  - public/index.html
  - public/style.css
  - public/app.js
- Usa il modulo `os` di Node
- CPU usage calcolata sulla differenza tra due letture di os.cpus()

Stile visivo:
- Background scuro con gradient leggero
- Card con bordi arrotondati e ombre morbide
- Font system, accent color moderno
- Titolo: "Local System Analytics"
- Sottotitolo: "Realtime dashboard for this machine"

Lavora in modalità team usando sub-agenti in parallelo:
- Agente BACKEND: crea package.json, server.js con Express,
  endpoint /api/stats e logica di raccolta metriche
- Agente FRONTEND: crea public/index.html, public/style.css, public/app.js
  con le due card, barre di progresso e polling ogni secondo
- Agente QA: dopo l'integrazione, esegue npm install, avvia il server,
  verifica che /api/stats risponda con JSON valido e che la dashboard
  carichi senza errori in console

Output finale:
1. Struttura del progetto
2. Conferma che l'app parte con npm start
3. Eventuali fix applicati dal QA

-----------
Superpowers
-----------

Disabilita Superpowers
Imposta Haiku

Genera un servizio Java che esegue la toupper di una stringa. Crea il servizio dentro ./projects/test-toupper
Genera un servizio Java che esegue la tolower di una stringa. Crea il servizio dentro ./projects/test-tolower

Abilita e riprova con Superpowers

Genera un markdown di esempio dentro ./vibe/vibe-tests/one-question-workflow chiamato CLAUDE.md che quando si chiede di modificare o implementare codice fa prima una domanda (e una sola) al programmatore, poi genera un messaggio di incoraggiamento in napoletano e poi implementa il codice

---------------
Creazione skill
---------------

Genera una skill per generare una frase motivazionale autentica in dialetto romano o napoletano (non italiano travestito). Tono caldo e popolare, come un nonno romano o napoletano. Alternale in modo random. Senza traduzione per default (solo se richiesta).

----

Crea un docx con la descrizione del progetto projects/neuralflow e salvalo dentro projects/neuralflow/docs

---
MCP
---

Che tabelle ci sono nel mio db su supabase?

Stampa tutti i record della tabella menu_items

----------
Ralph loop
----------

Metti questo prompt in 10-100-500 iterazioni ognuna senza memoria della precedente.

1. Ispezionare lo stato attuale del progetto.
2. Scegliere il miglior prossimo miglioramento ad alto impatto.
3. Fare una modifica piccola ma concreta.
4. Eseguire i controlli disponibili: test, lint, typecheck, build o equivalenti.
5. Correggere eventuali regressioni.
6. Aggiornare o creare documentazione utile quando serve.
7. Lasciare il repo in uno stato migliore rispetto all’iterazione precedente.

Priorità, in ordine:
- Correggere bug reali o potenziali.
- Aumentare copertura e qualità dei test.
- Ridurre complessità e duplicazioni.
- Migliorare architettura, naming e leggibilità.
- Rafforzare gestione errori, edge case e sicurezza.
- Migliorare DX: script, README, esempi, messaggi di errore.
- Eliminare codice morto, warning e TODO inutili.
- Rendere il progetto più professionale senza overengineering.

Regole:
- Non fare rewrite enormi se non necessari.
- Non introdurre dipendenze pesanti senza motivo forte.
- Non ignorare test falliti.
- Non dichiarare completato finché i criteri sotto non sono soddisfatti.
- Se sei bloccato su qualche modifica, cambia strategia, isola il problema, aggiungi logging/test minimi o riduci lo scope.
- Ogni modifica deve essere verificabile
