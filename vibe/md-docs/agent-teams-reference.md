# Agent Teams Reference Guide

Source: https://code.claude.com/docs/en/agent-teams
Requires: Claude Code v2.1.32+, `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`

---

## What Agent Teams Are

Multiple independent Claude Code sessions working in parallel. One session is the **team lead** — it creates the team, spawns teammates, manages the task list, and synthesizes results. Each **teammate** is a full Claude Code session with its own context window.

Unlike subagents (which only report back to the caller), teammates can message each other directly and self-coordinate via a shared task list.

---

## When to Use Agent Teams

**Use agent teams for:**
- Parallel research or review from different angles
- New modules/features where teammates own separate files
- Debugging with competing hypotheses (adversarial investigation)
- Cross-layer changes (frontend + backend + tests, each owned by a different teammate)

**Don't use agent teams for:**
- Sequential tasks (dependencies make parallelism pointless)
- Same-file edits (causes overwrites)
- Routine/simple tasks (coordination overhead isn't worth it)
- Tasks where only the final result matters (use subagents instead)

### Subagents vs Agent Teams

| | Subagents | Agent Teams |
|---|---|---|
| Context | Own window; results return to caller | Own window; fully independent |
| Communication | Report back to main agent only | Teammates message each other directly |
| Coordination | Main agent manages all work | Shared task list + self-coordination |
| Best for | Focused tasks, result-only | Complex work needing discussion |
| Token cost | Lower | Higher (each teammate = separate instance) |

**Rule of thumb:** Use subagents when you only need the output. Use agent teams when teammates need to share findings, challenge each other, or coordinate on approach.

---

## Architecture

| Component | Role |
|---|---|
| Team lead | Main session — creates team, spawns teammates, coordinates |
| Teammates | Separate Claude Code instances working assigned tasks |
| Task list | Shared work items; teammates claim and complete them |
| Mailbox | Direct messaging system between agents |

**Storage locations:**
- Team config: `~/.claude/teams/{team-name}/config.json`
- Task list: `~/.claude/tasks/{team-name}/`

The team config's `members` array contains each teammate's name, agent ID, and type — teammates read this to discover each other.

**Task states:** pending → in progress → completed. Tasks can have dependencies; blocked tasks unblock automatically when dependencies complete. File locking prevents race conditions when multiple teammates claim the same task.

---

## Display Modes

| Mode | How it works | Requirements |
|---|---|---|
| `in-process` | All teammates in your main terminal; Shift+Down to cycle | Any terminal |
| `tmux` / split panes | Each teammate gets its own pane | tmux or iTerm2 + `it2` CLI |

Default is `"auto"`: split panes if already in tmux, in-process otherwise.

```json
{ "teammateMode": "in-process" }
```

Or per-session: `claude --teammate-mode in-process`

**Note:** Split-pane mode is NOT supported in VS Code integrated terminal, Windows Terminal, or Ghostty.

---

## Context Teammates Receive

When spawned, a teammate loads:
- CLAUDE.md from the working directory
- MCP servers
- Skills
- The spawn prompt from the lead

**They do NOT receive:** the lead's conversation history.

This means spawn prompts must be explicit. Include all task-specific context directly in the prompt.

---

## Effective Prompt Patterns

### Starting a team
```
Create an agent team to explore [problem] from different angles:
- One teammate on [perspective A]
- One teammate on [perspective B]
- One playing devil's advocate
```

### Parallel code review
```
Create an agent team to review PR #142. Spawn three reviewers:
- One focused on security implications
- One checking performance impact
- One validating test coverage
Have them each review and report findings.
```

### Competing hypotheses debugging
```
Users report [bug]. Spawn 5 agent teammates to investigate different hypotheses.
Have them talk to each other to try to disprove each other's theories, like a
scientific debate. Update the findings doc with whatever consensus emerges.
```

### Specifying teammates and models
```
Create a team with 4 teammates to refactor these modules in parallel.
Use Sonnet for each teammate.
```

### Requiring plan approval
```
Spawn an architect teammate to refactor the authentication module.
Require plan approval before they make any changes.
```

### Rich spawn prompt (best practice)
```
Spawn a security reviewer teammate with the prompt: "Review the authentication
module at src/auth/ for security vulnerabilities. Focus on token handling,
session management, and input validation. The app uses JWT tokens stored in
httpOnly cookies. Report any issues with severity ratings."
```

---

## Permissions

- Teammates inherit the lead's permission settings at spawn time
- If the lead runs with `--dangerously-skip-permissions`, all teammates do too
- Per-teammate modes can be changed after spawning, not at spawn time
- Pre-approve common operations in permission settings before spawning to avoid friction

---

## Communication

- **Message**: send to one specific teammate
- **Broadcast**: send to all teammates simultaneously — use sparingly, costs scale with team size
- **Automatic delivery**: messages arrive without polling
- **Idle notifications**: teammates automatically notify the lead when they finish

---

## Hooks for Quality Gates

| Hook | Trigger | Exit 2 behavior |
|---|---|---|
| `TeammateIdle` | Teammate about to go idle | Send feedback, keep teammate working |
| `TaskCreated` | Task being created | Prevent creation, send feedback |
| `TaskCompleted` | Task being marked complete | Prevent completion, send feedback |

---

## Team Size Guidelines

- **Start with 3–5 teammates** for most workflows
- **5–6 tasks per teammate** keeps everyone productive without excessive context switching
- Token costs scale linearly with teammates — each has its own context window
- Three focused teammates often outperform five scattered ones
- Scale up only when work genuinely benefits from true parallelism

---

## Task Sizing

- **Too small:** coordination overhead > benefit
- **Too large:** teammates work too long without check-ins, risking wasted effort
- **Right size:** self-contained unit producing a clear deliverable (a function, a test file, a review)

---

## Cleanup

```
Clean up the team
```

The lead checks for active teammates and fails if any are still running. Shut down teammates first, then clean up.

**Always use the lead to run cleanup.** Teammates running cleanup may leave resources in an inconsistent state.

---

## Limitations (Experimental)

| Limitation | Impact |
|---|---|
| No session resumption for in-process teammates | `/resume` and `/rewind` don't restore teammates |
| Task status can lag | Blocked tasks may need manual nudge |
| Slow shutdown | Teammates finish current request before stopping |
| One team per session | Clean up before starting another |
| No nested teams | Only the lead can spawn teammates |
| Lead is fixed | Can't promote a teammate to lead |
| Split panes require tmux or iTerm2 | VS Code terminal, Windows Terminal, Ghostty unsupported |

---

## Troubleshooting

| Problem | Fix |
|---|---|
| Teammates not appearing | Press Shift+Down; check tmux is in PATH (`which tmux`) |
| Too many permission prompts | Pre-approve operations in permission settings |
| Teammate stopped on error | Shift+Down to check output; give instructions or spawn replacement |
| Lead shuts down too early | Tell it to wait; "Wait for your teammates to complete their tasks before proceeding" |
| Lead does work instead of delegating | "Wait for your teammates to complete their tasks before proceeding" |
| Orphaned tmux sessions | `tmux ls` then `tmux kill-session -t <name>` |
| Task stuck | Check if work is done; tell lead to nudge the teammate |

---

## Best Practices Summary

1. **Include full context in spawn prompts** — teammates don't see the lead's history
2. **Start with research/review tasks** — lower risk, clear value from parallelism
3. **Assign distinct file ownership** — prevent two teammates from editing the same file
4. **Use 3–5 teammates** — beyond that, coordination overhead grows faster than throughput
5. **Monitor and steer** — don't let the team run unattended; redirect early
6. **Size tasks for a clear deliverable** — too small wastes coordination; too large risks drift
7. **Use `CLAUDE.md`** — teammates read it from their working directory; use it for project-wide guidance
8. **Structure adversarial review** — explicitly tell teammates to challenge each other's theories for debugging
9. **Shut down before cleanup** — always stop all teammates before telling the lead to clean up
10. **Plan approval for risky tasks** — require it when a teammate is about to make significant changes
