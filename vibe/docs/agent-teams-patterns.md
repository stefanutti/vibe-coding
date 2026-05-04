# Agent Teams Patterns

Synthesized from a three-agent research team (Researcher, Strategist, Critic) that audited the agent-teams reference docs and stress-tested its use cases.

---

## Part 1: Configuration Reference

### Environment & Version

- **Requires**: Claude Code v2.1.32+
- **Enable**: `CLAUDE_CODE_EXPERIMENTAL_TEAMS=1`
- **One team per session** — clean up before starting another (failure mode on violation is undocumented)

### Display Modes

| Mode | Description | Requirements |
|---|---|---|
| `auto` | Split panes if in tmux, in-process otherwise | — |
| `in-process` | All teammates in your main terminal; Shift+Down to cycle | Any terminal |
| `tmux` | Each teammate in its own tmux pane | tmux in PATH |
| `split` | Split panes via iTerm2 | iTerm2 + `it2` CLI |

Set in `settings.json`:
```json
{ "teammateMode": "in-process" }
```

Or per-session flag:
```
claude --teammate-mode in-process
```

**Unsupported terminals for split-pane mode**: VS Code integrated terminal, Windows Terminal, Ghostty.

**Gap**: `auto` fallback behavior when iTerm2 is detected but `it2` CLI is missing is undocumented. If split panes silently fall back to in-process, the user may not notice until they check.

### Storage Locations

| Resource | Path |
|---|---|
| Team config | `~/.claude/teams/{team-name}/config.json` |
| Task list | `~/.claude/tasks/{team-name}/` |
| Agent definitions | `.claude/agents/` |

The `config.json` `members` array includes each teammate's `name`, `agentId`, and `type`. Teammates read this file to discover peers.

**Gap**: Valid `type` values for agent definitions are not documented. It is also undocumented whether the lead is included in the `members` array, or whether this file can be safely edited mid-session.

### Task Management

**Task states**: `pending` → `in_progress` → `completed` (also `deleted`)

**Task fields**: subject, description, status, owner, activeForm, metadata, blocks/blockedBy dependencies

**File locking** prevents race conditions when multiple teammates attempt to claim the same task simultaneously. This prevents double-claiming but does NOT prevent concurrent edits to the same file.

**Dependency behavior**: Blocked tasks unblock automatically when dependencies complete, but this unblocking does not guarantee the agent will act on it immediately — a manual nudge may be needed (documented as a known limitation).

**Gap**: The `5–6 tasks per teammate` guideline is asserted without empirical basis. Adapt based on actual task size, not this number.

**Gap**: Task failure recovery is undocumented. If a teammate crashes mid-task, it is unclear whether the task reverts to `pending`, stays locked with a dead owner, or triggers a lead notification.

### Permissions

- Teammates inherit the lead's permission settings **at spawn time**
- `--dangerously-skip-permissions` on the lead propagates to all teammates
- Per-teammate permission modes can be changed **after** spawning, but the mechanism to do so is undocumented
- Pre-approve common operations before spawning to avoid interrupt friction

### Hooks

| Hook | Trigger | Exit 2 behavior |
|---|---|---|
| `TeammateIdle` | Teammate about to go idle | Send feedback, keep teammate working |
| `TaskCreated` | Task being created | Prevent creation, send feedback |
| `TaskCompleted` | Task being marked complete | Prevent completion, send feedback |

**Gap**: Only exit code 2 is documented. Exit 0, exit 1, and other codes are not — hook authors don't have the full behavioral contract.

**Gap**: For `TeammateIdle`, how stdout is injected back to the teammate (as a message? appended to context?) is undocumented.

### Communication

- **Message**: one-to-one, by teammate name
- **Broadcast** (`*`): all teammates simultaneously — use sparingly, cost scales linearly with team size
- **Message delivery is turn-based**, not real-time. A teammate mid-computation will not act on a message until their current request completes. Do not design workflows that depend on mid-task interruption.
- **Idle notifications**: teammates automatically notify the lead when a turn ends; idle does not mean unavailable

### Cleanup

```
Clean up the team
```

The lead checks for active teammates and fails if any are still running. Always shut down all teammates before running cleanup. Do not run cleanup from a teammate — resources may be left in an inconsistent state.

**Gap**: What files and directories cleanup actually removes, and whether task history is preserved afterward, is undocumented.

---

## Part 2: Use Case Patterns

Each pattern includes recommended team structure, workflow, and known pitfalls.

### 1. Cross-Layer Feature Delivery

**Scenario**: A feature touches API, frontend, and test layers simultaneously. Sequential handoffs are slow; a single agent switching contexts loses coherence.

**Why agent teams**: Each layer gets dedicated context and can make progress in parallel. The API agent's contract becomes the other agents' interface contract.

**Team structure**: 3 agents — API, Frontend, Test — plus the lead coordinating interface contracts.

**Workflow**:
1. Lead defines the interface contract in a shared task or document before spawning
2. API agent implements and marks its task complete
3. Frontend and Test agents unblock and implement against the contract
4. Lead reviews integration

**Pitfalls**:
- Contract negotiation via messages has no enforcement. Mitigation: write the agreed interface contract to a shared file immediately after negotiation so all agents have a stable reference.
- Task `completed` is a mechanical signal only — it does not mean "interface is stable." Agents that depend on a stable contract must receive an explicit message from the API agent confirming finalization, not just observe a status change.
- Agents that have gone idle may not respond immediately to conflict-resolution messages.

---

### 2. Adversarial Security Review

**Scenario**: A new auth flow needs adversarial review. A single reviewer tends toward confirmation bias. Two reviewers with opposing mandates surface more issues.

**Why agent teams**: Direct agent-to-agent messaging allows an Attacker to challenge the Defender's responses across multiple rounds, creating genuine adversarial pressure.

**Team structure**: 2 agents — Attacker (find exploits) and Defender (explain mitigations) — plus the lead synthesizing findings.

**Workflow**:
1. Both agents read the same target files
2. Attacker enumerates vulnerabilities and messages Defender
3. Defender responds with mitigations; Attacker challenges weak mitigations
4. Lead synthesizes the exchange into a findings report

**Pitfalls**:
- Multi-round exchange degrades independence. By round two, the Attacker is anchored to the Defender's framing. Mitigation: require the Attacker to complete a full independent analysis before any exchange begins, and cap rounds at two.
- The lead does NOT receive agent conversation history. Both Attacker and Defender must send a final summary directly to the lead at the end of each round — do not rely on the lead inferring results from idle notifications.
- Agents must be explicitly told which files to read in spawn prompts. Specify the exact file list in each agent's spawn prompt; don't assume they'll independently arrive at the same scope.

---

### 3. Large Codebase Migration

**Scenario**: Migrating a large codebase to a new API, framework, or pattern. The work is parallelizable by module or dependency tier.

**Why agent teams**: Independent modules can be migrated in parallel with no shared file ownership. A coordinator agent can handle cross-cutting utilities.

**Team structure**: N migration agents (one per tier or module cluster) + 1 coordinator for shared utilities + lead for sequencing and integration.

**Workflow**:
1. Lead partitions work by dependency tier (leaves first, then dependents)
2. Migration agents claim their tier's tasks and migrate independently
3. Coordinator handles shared utilities, broadcasts breaking changes
4. Lead runs integration tests and routes failures back to responsible agents

**Pitfalls**:
- Broadcast messages are turn-based, not real-time. Agents already mid-migration may write incorrect call sites before a broadcast about a breaking utility change lands. Mitigation: instruct agents in spawn prompts to check their inbox before editing each file, so breaking change notifications land before the edit, not after.
- File locking on task claiming does NOT prevent concurrent file edits. Any shared utility must be claimed as an explicit sub-task before editing. Two agents that both need to touch a shared file must coordinate via the task list, not just via messaging.
- Failed integration tests cannot be cleanly attributed to a specific agent's changes when multiple agents have touched related code. Consider per-agent integration test runs rather than a single final suite.

---

### 4. Parallel Technical Due Diligence

**Scenario**: Evaluating a codebase acquisition or vendor across multiple dimensions (security, performance, API quality, test coverage, dependency risk) under time pressure.

**Why agent teams**: Each dimension requires deep focus and produces a standalone report. Parallelism compresses the timeline and prevents single-reviewer fatigue.

**Team structure**: 4–5 agents, each owning one dimension. Lead synthesizes findings and identifies cross-domain risks.

**Workflow**:
1. Lead defines evaluation scope and assigns dimensions to agents via spawn prompts
2. Agents investigate independently, produce structured reports, message lead when complete
3. Lead identifies cross-domain conflicts (e.g., security finding contradicts API design finding)
4. Lead produces final synthesis

**Pitfalls**:
- Agents cannot recognize cross-domain relevance of their findings without knowing what peers are looking for. Spawn prompts must include brief scope summaries of all other agents, not just their own scope.
- When two agents rate the same finding differently (e.g., Security calls an API pattern high risk, API Design calls it acceptable), the lead has no structured protocol to resolve this. Define the resolution approach before spawning (e.g., security concerns override design preferences).
- Stated team size may drift during planning. Count agents in your structure explicitly before spawning to avoid inconsistencies.

---

### 5. Documentation Sprint

**Scenario**: A large service has many undocumented or stale docs pages. Each service or module can be documented independently.

**Why agent teams**: Documentation is embarrassingly parallel — each agent owns its assigned service's docs with no cross-editing risk if scoped correctly.

**Team structure**: N documentation agents (one per service/module) + 1 consistency reviewer + lead for final integration.

**Workflow**:
1. Lead assigns one service per agent as a task
2. Documentation agents read source, write/update docs, mark tasks complete
3. Consistency reviewer reads all completed docs, flags terminology and pattern inconsistencies
4. Lead integrates feedback

**Pitfalls**:
- Tasks per service are unequal. Agents finishing small services go idle while others work on larger ones, accruing cost with no output. Assign multiple small services to a single agent, or use a shared task queue that agents pull from rather than pre-assigning at spawn time.
- Cross-cutting pattern detection requires reading peer agents' assigned code, which is outside their assigned scope. If you want agents to flag shared patterns, explicitly authorize this in spawn prompts.
- A late-binding consistency pass is expensive — idle agents must reconstruct context to apply corrections. Consider rolling consistency checks after each agent completes rather than a single pass at the end.

---

## Part 3: Gaps & Recommendations

### Gaps in the Reference Documentation

These are areas where the current `agent-teams-reference.md` is incomplete or misleading.

**Missing: Spawn prompt guidance**
The docs state prompts must be "fully self-contained" but give no guidance on what to include, recommended length, or failure consequences of under-specified prompts. Add a checklist: working directory, task scope, file ownership boundaries, peer agent names and scopes, messaging protocol.

**Missing: Failure modes and recovery**
No coverage of what happens when a teammate crashes mid-task. Does the task revert to pending? Stay locked with a dead owner? Does the lead get notified? This is a likely first-use failure scenario.

**Missing: Message delivery contract**
"Automatic delivery" implies real-time push, but delivery is turn-based. An agent mid-computation won't act on a message until their current request completes. Any workflow relying on mid-task coordination must account for this.

**Missing: Cost controls**
Linear token cost scaling is noted, but there is no documented way to set limits, monitor consumption, or set up alerts. Add guidance on cost management for large teams.

**Missing: Cleanup scope**
What the cleanup command actually removes (files, directories, task history) is undocumented. Users cannot make informed decisions about cleanup without this.

**Missing: Version guidance**
Requires v2.1.32+ but there is no changelog, deprecation notices, or migration guidance. Add at minimum a "what changed in this version" note.

**Underdocumented: `teammateMode` auto fallback**
The auto mode fallback when split panes are unavailable is not described. Document the detection logic and fallback chain.

**Underdocumented: Hook exit codes**
Only exit code 2 is specified. Document the full exit code contract (0, 1, 2, other).

**Underdocumented: `config.json` `members` array**
Valid `type` values are not listed. Whether the lead is included is not stated. Whether the file can be edited mid-session is not stated.

**Underdocumented: Per-teammate permission changes**
Post-spawn permission changes are mentioned as possible but no mechanism is described.

### Recommendations for the Reference Docs

1. **Add a "Failure Modes" section** covering: crashed teammate, stuck task, failed message delivery, session close with in-flight work.
2. **Clarify message delivery semantics** — explicitly state turn-based delivery, not real-time push.
3. **Add a spawn prompt checklist** — what every spawn prompt must include to be self-contained.
4. **Document the full hook exit code contract** — exit 0, 1, 2, and other.
5. **Add "what can go wrong" subsections** to each use case in the reference docs.
6. **Document cleanup scope** — exactly what files are removed and whether history is preserved.
7. **Replace the "5–6 tasks per teammate" guideline** with a principled sizing rule based on task granularity, not an arbitrary number.
8. **Add cost management guidance** — how to estimate, monitor, and limit token costs for multi-agent sessions.
