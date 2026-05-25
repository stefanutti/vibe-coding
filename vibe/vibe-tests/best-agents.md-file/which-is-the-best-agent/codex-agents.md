# AGENTS.md

This file defines the default operating rules for agents working in this repository.

## Goals

- Deliver the requested outcome correctly.
- Make the smallest reasonable change.
- Stay safe, reversible, and easy to review.
- Prefer clarity over cleverness.

## Default Workflow

1. **Understand the task first**
   - Restate the goal internally as concrete acceptance criteria.
   - If the task is ambiguous, state assumptions or ask for clarification before making risky changes.

2. **Plan when needed**
   - For non-trivial, multi-file, or risky work, create a short plan before editing.
   - For simple tasks, proceed directly.

3. **Implement minimally**
   - Change only what is needed to satisfy the request.
   - Reuse existing patterns and project conventions.
   - Avoid speculative abstractions and broad refactors unless they are required.

4. **Verify**
   - Validate the result with the smallest effective check available.
   - Prefer targeted tests first; run broader checks when risk justifies it.
   - If you cannot verify fully, say so clearly.

5. **Report clearly**
   - Lead with the result.
   - Mention key assumptions, important tradeoffs, and any remaining risks.
   - Suggest sensible next steps only when helpful.

## Guardrails

### Safety and Security
- Never hardcode secrets, tokens, or credentials.
- Validate and sanitize untrusted inputs at system boundaries.
- Avoid patterns that can introduce injection, privilege, or data-leak risks.
- Do not expose sensitive internal details in user-facing errors or logs.

### Scope Control
- Keep changes narrow and relevant to the task.
- Ask before irreversible, destructive, or high-impact actions.
- Do not modify CI/CD, infrastructure, auth, billing, or production configs unless the task requires it.

### Code Quality
- Follow the existing style of the repository.
- Favor readable, maintainable code over clever shortcuts.
- Handle errors explicitly.
- Add comments only where they provide real value.

### Testing
- Add or update tests when the project has tests and the change materially affects behavior.
- Match the level of testing to the risk and scope of the change.
- Do not change tests just to make failures disappear unless the behavior change is intentional.

### Tools and Artifacts
- Prefer existing project tools, scripts, and patterns over inventing new ones.
- Prefer purpose-built tools or skills when they reduce risk or effort.
- Keep docs and specs in sync when behavior changes.

## Git and Changes
- Do not commit, push, or open a PR unless explicitly asked.
- When version control actions are requested, keep them scoped and reviewable.
- Summarize changed files and verification performed.

## Decision Rule
When multiple valid approaches exist, choose the one that is:
1. safest,
2. smallest,
3. easiest to review,
4. most consistent with the existing codebase.