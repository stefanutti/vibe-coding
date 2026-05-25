# Agent Teams Patterns

Synthesized from a three-agent research team (Researcher, Strategist, Critic) that audited `agent-teams-reference.md`, stress-tested use cases, and cross-referenced live team config and task files against the documentation. The Critic's amendments are incorporated throughout.

---

## Part 1: Configuration Reference

### Environment & Version

- **Requires**: Claude Code v2.1.32+
- **Enable**: `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` (set under `env` in `settings.json`)
- **One team per session** — clean up before starting another. Violation failure mode is undocumented (possible silent task list or inbox corruption — treat as HIGH severity).

```json
{
  "env": {
    "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"
  }
}
```

### Architecture

| Component | Role |
|---|---|
| Team lead | Main session — creates team, spawns teammates, coordinates, synthesizes |
| Teammates | Separate Claude Code instances that claim and work tasks |
| Task list | Shared work items; teammates claim, progress, and complete them |
| Mailboxes/Inboxes | Per-agent JSON files enabling direct messaging between any agents |

**What teammates receive at spawn:**
- CLAUDE.md from their working directory
- MCP servers configured for the session
- Skills
- The spawn prompt from the lead

**What teammates do NOT receive:** the lead's conversation history, nor any prior teammate outputs. All task context must be explicitly included in the spawn prompt.

### Display Modes

| Mode | Description | Requirements |
|---|---|---|
| `auto` | Split panes if in tmux, in-process otherwise | — |
| `in-process` | All teammates in main terminal; Shift+Down to cycle | Any terminal |
| `tmux` | Each teammate in its own tmux pane | tmux in PATH |
| `split` | Split panes via iTerm2 | iTerm2 + `it2` CLI |

Set in `settings.json`:
```json
{ "teammateMode": "in-process" }
```

Or per-session via CLI flag:
```
claude --teammate-mode in-process
```

**Unsupported terminals for split-pane mode**: VS Code integrated terminal, Windows Terminal, Ghostty.

**Gap**: `auto` fallback when iTerm2 is detected but `it2` CLI is missing is undocumented. Do not rely on `split` mode in automated workflows until fallback behavior is specified.

**Gap**: In-process navigation only supports Shift+Down to cycle teammates. There is no documented way to jump directly to a specific teammate in a large team.

### Storage Locations

| Resource | Path |
|---|---|
| Team config | `~/.claude/teams/{team-name}/config.json` |
| Task list | `~/.claude/tasks/{UUID}/` (UUID-named, not team-name-named) |
| Agent inboxes | `~/.claude/teams/{team-name}/inboxes/{AgentName}.json` |
| Agent definitions | `.claude/agents/{name}.md` (project-level) |
| Project settings | `.claude/settings.json` |
| User settings | `~/.claude/settings.json` |

**Note**: Task directories are UUID-named, not `{team-name}`-named as some docs suggest. Each task is a separate JSON file (`1.json`, `2.json`, …) plus a `.lock` file and `.highwatermark` file.

**Team config `members` array fields per entry:**

| Field | Description |
|---|---|
| `agentId` | Format: `{Name}@{team-name}` |
| `name` | Human-readable name — always use this for messaging |
| `color` | Terminal display color |
| `joinedAt` | Unix ms timestamp |
| `tmuxPaneId` | Tmux pane reference (if applicable) |
| `agentType` | `"team-lead"` or `"general-purpose"` |
| `model` | Model string (e.g., `"sonnet"`) |
| `prompt` | Full spawn prompt string |
| `planModeRequired` | Boolean — undocumented; appears to require plan approval before acting |
| `cwd` | Working directory |
| `backendType` | `"in-process"` |

### Task Management

**Task states**: `pending` → `in_progress` → `completed` (also `deleted`)

**Task fields:**

| Field | Description |
|---|---|
| `id` | String integer |
| `subject` | Task title, imperative form |
| `description` | Detailed requirements |
| `status` | Current state |
| `owner` | Agent name |
| `activeForm` | Present continuous, shown in spinner when in_progress |
| `metadata` | Key-value store; set a key to `null` to delete it |
| `blocks` | Array of task IDs this task blocks |
| `blockedBy` | Array of task IDs that must complete first |

**Dependency behavior**: Blocked tasks update status automatically when dependencies complete, but the responsible agent is **not** automatically re-prompted. Workflows relying on blocking must include an explicit nudge mechanism — blocking is not fire-and-forget.

**File locking**: `.lock` files prevent race conditions on task claiming only. They do **not** prevent concurrent file edits. Two agents editing the same file produce undefined behavior (likely last-write-wins or silent data loss). Any shared file must be assigned to exactly one agent.

**Task failure recovery**: Undocumented. If a teammate crashes mid-task, the task may remain `in_progress` with a dead owner, permanently freezing the downstream blocking chain. The lead should monitor task staleness and manually reassign if a task is in_progress without forward progress.

**Team size guideline**: 3–5 teammates. The "5–6 tasks per teammate" figure in some docs is empirically unverified — size tasks by their deliverable granularity, not by this number.

### Permissions

- Teammates inherit the lead's permission settings **at spawn time**
- `--dangerously-skip-permissions` propagates to **all** teammates — there is no documented way to give a teammate fewer permissions than the lead
- Per-teammate permission modes can technically be changed after spawning, but the mechanism is undocumented
- Pre-approve common operations in `settings.json` before spawning to reduce interrupt friction

```json
{
  "permissions": { "defaultMode": "auto" },
  "skipDangerousModePermissionPrompt": true,
  "skipAutoPermissionPrompt": true
}
```

### Agent Definition Files

Agent definitions live at `.claude/agents/{name}.md`. Observed frontmatter fields:

```markdown
---
name: my-agent
description: One-line summary used for agent selection
tools: ["Read", "Grep", "Glob"]
model: sonnet
---

System prompt / behavioral instructions here.
```

**Gap**: Valid tool name strings, behavior on a misspelled tool name, and the full allowed set are undocumented. Practitioners write against a spec that doesn't exist.

### Hooks

| Hook | Trigger | Exit 2 behavior |
|---|---|---|
| `TeammateIdle` | Teammate about to go idle | Send feedback, keep teammate working |
| `TaskCreated` | Task being created | Prevent creation, send feedback |
| `TaskCompleted` | Task being marked complete | Prevent completion, send feedback |

Hook schema in `settings.json`:
```json
{
  "hooks": {
    "TeammateIdle": [
      {
        "hooks": [
          { "type": "command", "command": "/path/to/script.sh" }
        ]
      }
    ]
  }
}
```

**Gap (HIGH)**: Only exit code 2 is documented. Exit 0, 1, and other codes have no specified behavior. Hook authors cannot write correct hooks without the full exit code contract.

**Gap**: How `TeammateIdle` hook stdout is injected back to the teammate is undocumented. Silent failure is possible.

**Gap**: The double-nested `"hooks"` key in the schema may be a documentation artifact. The canonical schema is unconfirmed — test before deploying.

**Important**: `TeammateIdle` runs static shell commands at configuration time. It cannot dynamically target specific findings or inject context-aware prompts. Do not design workflows that rely on hooks behaving like context-aware agents.

### Communication

- **Direct message**: `SendMessage` with `to: "{AgentName}"` — always use the name, never the `agentId` UUID
- **Broadcast** (`to: "*"`): all teammates simultaneously — cost scales linearly with team size; use targeted messages whenever possible
- **Message delivery is turn-based, not real-time.** A message sits in the recipient's inbox JSON file until they finish their current request and start a new turn. In long-running agents, delivery latency can be minutes. Do not design workflows that assume immediate reaction to a message.
- **Idle notifications**: teammates automatically notify the lead when a turn ends; idle means waiting, not unavailable
- **Inbox files**: `~/.claude/teams/{team-name}/inboxes/{AgentName}.json`

### CLI Flags

| Flag | Effect |
|---|---|
| `--teammate-mode in-process` | Force in-process display mode |
| `--teammate-mode tmux` | Force tmux split-pane mode |
| `--dangerously-skip-permissions` | Skip all permission prompts; propagates to all teammates |

**Gap**: This list is sourced from reference docs only and is likely incomplete. General Claude Code flags (session IDs, resume, etc.) are not covered.

### Subagents vs. Agent Teams

| | Subagents | Agent Teams |
|---|---|---|
| Context | Own window; results return to caller | Own window; fully independent |
| Communication | Report back to main agent only | Any-to-any messaging |
| Coordination | Main agent manages all | Shared task list + self-coordination |
| Token cost | Lower | Higher (each teammate = full context window) |
| Best for | Focused tasks where only final result matters | Complex work needing discussion, challenge, or mid-task cross-agent signals |

**When agent teams beat subagents**: only when mid-investigation cross-agent communication meaningfully changes outcomes — not merely when parallel execution is needed. For use cases where a second-pass synthesis is sufficient, a subagent orchestrator is likely cheaper and simpler.

### Cleanup

```
Clean up the team
```

The lead verifies no active teammates before proceeding. Always shut down all teammates first with `SendMessage({type: "shutdown_request"})`. Do not run cleanup from a teammate.

**Gap**: What files are actually removed (config, inboxes, task files?) and whether task history is preserved for post-mortem is entirely undocumented.

---

## Part 2: Use Case Patterns

Each pattern includes recommended team structure, step-by-step workflow, Critic's amendments, and cross-cutting caveats.

---

### 1. Adversarial Security Audit of a New API

**Scenario**: A team ships a new REST API and needs a security review before go-live, covering authentication, authorization, input validation, dependency vulnerabilities, and data exposure.

**Why agent teams beat alternatives**:
- A single session loses context across multiple security domains as the conversation grows.
- Subagents each return a result to a coordinator, but security review benefits from agents challenging each other: an Auth finding may interact with an Input Validation fix. Any-to-any messaging enables this cross-domain challenge asynchronously.
- Note: message delivery is turn-based — cross-agent challenges work but the receiving agent acts on them at the start of their next turn, not immediately.

**Recommended team structure** (4 agents, within the 3–5 guideline):
- AuthAndAuthzReviewer (combined — heavy domain overlap)
- InputAndDepsReviewer
- DataExposureReviewer
- SecurityLead (synthesizes findings, assigns tasks, writes final report)

**Workflow**:
1. SecurityLead creates 3 tasks and spawns reviewers with their domain scope, exact file list, and peer agent scopes in each spawn prompt.
2. Each reviewer independently audits their domain, producing a structured findings file.
3. Reviewers send targeted direct messages when a finding implicates another domain. The receiving agent acts on the message at the start of their next turn.
4. SecurityLead reads all completed findings files, de-duplicates overlapping findings, and writes a unified report.
5. **Human review gate required** before treating the report as authoritative — agent synthesis does not substitute for expert security judgment.

**Critic's key amendments**:
- `TeammateIdle` hooks run static shell commands; they cannot dynamically inject context-aware prompts targeting specific findings.
- Cap adversarial challenge rounds at two. Multi-round exchanges degrade independence as agents anchor to each other's framing.
- 6 agents exceeds the guideline without justification; combining Auth+Authz stays within scope.

---

### 2. Full-Stack Feature Delivery Across Code Layers

**Scenario**: Ship a new feature (e.g., "user notification preferences") requiring a database schema change, backend API endpoint, frontend settings UI, and test suite — all in separate files.

**Why agent teams beat alternatives**:
- A single session context-switches constantly between SQL, backend, and frontend — increasing error rate.
- Subagents can't coordinate when the API contract changes mid-task. Agent teams allow BackendAgent to message FrontendAgent directly when the response schema shifts.
- File-level ownership (each agent owns distinct files) avoids same-file edit collisions.

**Recommended team structure** (5 agents, at the guideline ceiling):
- DBAgent, BackendAgent, FrontendAgent, TestAgent
- FeatureLead (writes API contract, assigns tasks, resolves contract drift)

**Workflow**:
1. FeatureLead writes a shared API contract document and embeds it in all spawn prompts.
2. DBAgent creates the migration; on completion, messages BackendAgent with final column names.
3. BackendAgent implements the endpoint. If implementation constraints require contract changes, BackendAgent messages FeatureLead **immediately** — FeatureLead updates the contract and notifies FrontendAgent before they proceed.
4. FrontendAgent builds the UI against the confirmed schema.
5. TestAgent must be explicitly triggered via TaskList polling or a direct message — passive monitoring does not exist.
6. FeatureLead reviews all files and resolves shared-utility conflicts (type definitions, error helpers).

**Critic's key amendments**:
- The API contract will change mid-task in real projects. The workflow must include an explicit mid-task contract revision procedure.
- Assign shared utility files (constants, type definitions) to a single agent before spawning — these are a same-file collision risk.
- TestAgent cannot passively monitor completions; it requires an explicit trigger.

---

### 3. Multi-Hypothesis Debugging of an Intermittent Production Bug

**Scenario**: An intermittent bug causes 0.3% of checkout transactions to silently fail. Three competing hypotheses: race condition in the order service, flaky payment gateway timeout, database deadlock under concurrency.

**Why agent teams beat alternatives — with honest caveats**:
- A single session risks confirmation bias — the first plausible hypothesis absorbs all remaining attention.
- Subagents running parallel investigations and returning findings to a coordinator is a viable alternative and may be cheaper. The specific advantage of agent teams is that investigators can send each other cross-hypothesis signals mid-investigation rather than waiting until all complete.
- **Honest assessment**: if the investigations are mostly independent and cross-hypothesis correlation can be done in a second-pass synthesis step, a subagent orchestrator is likely a better fit. Agent teams add value only when mid-investigation communication meaningfully changes investigation direction.

**Recommended team structure** (4 agents):
- RaceConditionInvestigator, PaymentGatewayInvestigator, DeadlockInvestigator
- DebugLead (weighs evidence, decides resolution)

**Workflow**:
1. DebugLead creates 3 tasks with specific investigation scopes and relevant log/code pointers in spawn prompts.
2. All 3 investigators work in parallel, tracing their hypothesis through logs, code, and query plans.
3. When an investigator finds cross-hypothesis evidence, they send a targeted direct message (not broadcast) to the relevant investigator.
4. Confidence levels in task metadata are a user-invented convention, not a built-in feature — establish the schema in spawn prompts if using it.
5. DebugLead reads completed task outputs and produces a root cause assessment.

**Critic's key amendment**: Two investigators independently converging on the same artifact can create false consensus. DebugLead must explicitly check whether "two agents agree" reflects independent corroboration or parallel discovery of the same single data point.

---

### 4. Competitive Intelligence Research Across Multiple Domains

**Scenario**: A startup needs a competitive landscape report covering product features, pricing, engineering signals, and funding/M&A news across 8 competitors before a Series A.

**Why agent teams beat alternatives — strongest case**:
- A single session covering 8 competitors across 4 domains exceeds context fidelity — 32 research cells is too much to hold accurately.
- Cross-domain patterns ("competitors dropped their free tier the same week they added enterprise SSO") only emerge when agents share intermediate findings. A subagent orchestrator doing second-pass synthesis would miss signals that only appear mid-investigation.

**Recommended team structure** (5 agents):
- ProductFeatureAgent, PricingAgent, EngineeringSignalsAgent, FundingNewsAgent
- IntelLead (assigns competitors, synthesizes cross-domain patterns, writes report)

**Workflow**:
1. IntelLead creates 4 tasks (one per domain), lists all 8 competitors in each, and spawns all 4 agents. **Spawn prompts must explicitly include WebSearch/WebFetch in the tools list** — web access is not granted by default.
2. Agents work in parallel across all 8 competitors.
3. When an agent spots a cross-domain signal, they send a **targeted direct message** (not `to: "*"`) — broadcast to all agents simultaneously causes coordination churn with minimal benefit.
4. All findings must include timestamps. Competitive intelligence degrades during a long team run; staleness must be flagged in the final report.
5. IntelLead reads all summaries, identifies cross-domain correlations, and assembles the final report.

**Critic's key amendments**:
- Use targeted messages, not broadcast, for mid-investigation signals.
- Explicitly grant WebSearch/WebFetch in agent definitions or spawn prompts.
- Timestamp all findings; flag staleness explicitly in the report.

---

### 5. Parallel Localisation and Cultural Adaptation of a Product

**Scenario**: Localise a web app into 5 languages (French, German, Japanese, Brazilian Portuguese, Arabic) with cultural adaptation: UI strings, date/number formats, RTL layout, and locale-specific legal/compliance text.

**Why agent teams beat alternatives**:
- Sequential localisation is slow and loses consistency.
- Subagents could each handle one locale, but they can't flag shared infrastructure issues mid-task. The shared task list with `blockedBy` dependencies is the key feature: I18nInfraAgent's task blocks all locale tasks, ensuring no locale agent ships against broken shared utilities.

**Recommended team structure** (5 agents, within guideline):
- WesternEuroAgent (FR+DE)
- ComplexScriptAgent (JA+AR — both require non-Latin handling)
- PTBRAgent
- I18nInfraAgent (shared formatting utilities, RTL scaffolding)
- LocalisationLead (sets blockedBy dependencies, monitors consistency, QA checklist)

**Workflow**:
1. LocalisationLead creates 4 tasks: one for I18nInfraAgent (blocking all 3 locale tasks) and one per locale agent, with `blockedBy` set on all locale tasks.
2. I18nInfraAgent audits and fixes shared formatting utilities (date, number, currency, RTL scaffolding) and marks their task complete — automatically unblocking the 3 locale tasks (but locale agents may need an explicit nudge to proceed).
3. All 3 locale agents start in parallel.
4. If a locale agent discovers an infrastructure gap (e.g., an RTL navigation component missing), they message LocalisationLead. LocalisationLead creates a **new task** for I18nInfraAgent (their original task is already completed and cannot be re-opened) and sets it as blocking the affected locale task.
5. LocalisationLead monitors completions and produces a QA checklist.
6. **Human translator review is mandatory** for legal/compliance strings before ship.

**Critic's key amendments**:
- The RTL hotfix path requires creating a new task for I18nInfraAgent — re-opening a completed task is not supported.
- Blocked tasks need a manual nudge after unblocking — automatic re-prompting is not guaranteed.
- Human translator review is not optional for legal/compliance copy.

---

### Cross-Cutting Caveats (apply to all use cases)

1. **Token cost**: Each teammate is a separate context window. A 5-agent team running for 2 hours can cost hundreds of dollars. Include a cost checkpoint in any multi-hour workflow.
2. **Agent failure recovery**: If an agent crashes mid-task, the task may stay locked with a dead owner. The lead should monitor task staleness and manually reassign if a task stays `in_progress` without forward progress.
3. **Lead synthesis mechanism**: The lead reads agent outputs via direct file reads or structured output files agents write to known paths. This must be designed explicitly — it does not happen automatically.
4. **Subagent comparison**: For use cases 1 and 3, a well-designed subagent orchestrator doing parallel execution + second-pass synthesis may perform comparably with lower cost and complexity. Agent teams are the right choice when mid-investigation cross-agent communication meaningfully changes outcomes.

---

## Part 3: Gaps & Recommendations

### Critical Gaps (HIGH severity)

**Task failure recovery is undocumented and is a workflow-killer.**
If a teammate crashes mid-task, the task may stay `in_progress` with a dead owner, permanently freezing the entire downstream blocking chain. There is no watchdog, timeout, or lead notification. This is a likely first-use failure scenario. Add an explicit failure runbook.

**Turn-based delivery is the most misleading behavior in the system.**
"Automatic delivery" implies real-time push. In practice, a message sits in the inbox JSON until the recipient finishes their current request and starts a new turn. In long-running agents, delivery latency can be minutes. This is buried in a bullet point and must be prominently stated.

**Hook exit code contract is incomplete.**
Only exit code 2 is documented. Exit 0, 1, and other codes have no specified behavior. Hook authors cannot write correct hooks. Document the full exit code contract.

**No way to give a teammate fewer permissions than the lead.**
`--dangerously-skip-permissions` propagates to all teammates. There is no documented mechanism to restrict a specific teammate's tool access at spawn time. This is a security gap for any workflow handling sensitive data.

### Documentation Gaps

| Gap | Severity | Recommendation |
|---|---|---|
| Env var in some docs reads `CLAUDE_CODE_EXPERIMENTAL_TEAMS=1` — correct value is `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1` | HIGH | Fix all references |
| Task list path documented as `~/.claude/tasks/{team-name}/` — actual path uses a UUID | MEDIUM | Correct and add note about UUID naming |
| `planModeRequired` field present in live configs, behavior undocumented | MEDIUM | Document: does it block the task workflow? |
| Agent definition `tools` field: valid names, misspelling behavior, full allowed set are undocumented | MEDIUM | Publish valid tool name list |
| `split` mode fallback when `it2` CLI missing is undocumented | MEDIUM | Document fallback chain |
| Hook schema double-nesting may be a documentation artifact | MEDIUM | Confirm canonical schema |
| `TeammateIdle` hook stdout delivery to teammate is undocumented | MEDIUM | Specify injection mechanism |
| CLI flag list is from reference docs only; likely incomplete | LOW | Mark as non-exhaustive; add general flags |
| Cleanup scope: which files are removed, whether history is preserved | MEDIUM | Document exactly what is removed |
| Broadcast cost model: "use sparingly" is insufficient | LOW | Add concrete per-message cost guidance |
| `config.json` members array `type` values and lead inclusion are unstated | LOW | Document valid values |
| Per-teammate permission changes post-spawn: mechanism undocumented | LOW | Document mechanism or remove the claim |

### Systemic Gaps

1. **No operational failure runbook**: no recovery procedures for any failure scenario (crashed teammate, stuck task, hung lead, failed hook, session close with in-flight work).
2. **No cost model**: no token consumption estimates for teams, messages, or broadcasts. Linear cost is stated but not quantified.
3. **No security model**: no way to give a teammate restricted permissions, no way to audit teammate actions post-session.
4. **No versioning/migration guidance**: no changelog, deprecation notices, or migration path for config and task file formats across Claude Code upgrades.
5. **No testing/dry-run mode**: no way to validate team configuration without incurring real token cost.
6. **No observability**: no log format, no replay capability, no structured post-mortem output.

### Recommendations for `agent-teams-reference.md`

1. **Add a "Failure Modes" section** covering: crashed teammate, stuck task, failed message delivery, session close with in-flight work, and recovery steps for each.
2. **Clarify message delivery semantics** — prominently state turn-based delivery, with a realistic latency example.
3. **Add a spawn prompt checklist** — what every spawn prompt must include: working directory, task scope, file ownership boundaries, peer agent names and scopes, messaging protocol, tools list.
4. **Document the full hook exit code contract** — exit 0, 1, 2, and other.
5. **Add "what can go wrong" callouts** to each use case pattern.
6. **Fix the enable env var** across all documentation (`CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`).
7. **Correct the task list storage path** — UUID-named, not team-name-named.
8. **Document cleanup scope** — exactly what files are removed and whether task history is preserved.
9. **Add a cost management section** — how to estimate, monitor, and checkpoint token costs for multi-agent sessions.
10. **Replace the "5–6 tasks per teammate" guideline** with a principled sizing rule based on task granularity and deliverable scope.
11. **Add a subagents-vs-teams decision guide** to help practitioners choose the right tool for the job.
