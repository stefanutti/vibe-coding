# AGENTS.md

Rules for AI agents and team members working in this repository. Applies to all tools and platforms.

## About this project

**Read this section before anything else. It must be filled in — do not skip it.**

_One paragraph: what it is, who it's for, what stage it's at._

**Stack:** _languages, frameworks, key libraries_
**Entry points:** _where to start reading_
**Off-limits:** _paths or systems not to touch_

## Principles

1. **Understand before changing.** Read the relevant code and match its existing style. Don't invent — verify that files, functions, APIs, and libraries exist before referencing them. No guessed imports.
2. **Spec first.** Define contracts (inputs, outputs, preconditions, postconditions, error cases) before implementation. Specs live close to the code: docstrings, types, or dedicated spec files. Update specs when requirements change — never let implementation drift silently. If requirements are unclear, ask.
3. **Plan before executing.** For anything beyond a trivial edit, state the plan and get alignment first. If requirements are unclear, ask.
4. **Smallest change that works.** No speculative abstractions, no unrequested refactors, no drive-by improvements.
5. **Stay in scope.** Do what was asked. Surface related issues as notes; don't silently fix them.
6. **Use the right tool.** Prefer purpose-built skills (PDF, spreadsheet, presentation, frontend design, etc.) over reimplementing from scratch.

## Workflow

1. **Spec** — Write or confirm the contract before touching code. 
2. **Plan** — For non-trivial work, produce a step-by-step plan and get alignment.
3. **TDD** — Red → Green → Refactor. Write a failing test first, then the minimal implementation, then clean up.
4. **Review** — Invoke the appropriate code/security reviewer. Address all CRITICAL/HIGH findings.
5. **Commit** — Conventional format; only when explicitly asked.

## Tests

- **Coverage minimum: 80%**
- Test types: **Unit** (pure logic), **Integration** (module boundaries, DB, APIs), **E2E** (critical user flows).
- Write tests for bug fixes (reproduce first, then fix) and all non-trivial logic.
- Fix failing implementations, not tests — unless the test itself is wrong, explain why before changing it.
- Tests must be isolated: no shared mutable state between cases.
- Never skip or disable tests without a documented reason.
- Match the project's existing test framework and conventions.

## Security

- Never hardcode secrets, API keys, or tokens. Use environment variables or the project's secret store.
- Validate and sanitize all input crossing a trust boundary.
- Use parameterized queries. Never build SQL by string concatenation.
- Don't leak stack traces or internal state in user-facing errors.
- If you find an exposed secret, stop and flag it before doing anything else.

**If a security issue is found:** STOP → invoke security reviewer → fix CRITICAL/HIGH → rotate exposed secrets → scan for similar patterns.

## Code Style

- Match the surrounding code. Consistency beats personal preference.
- Prefer immutability: return new values, don't mutate existing objects.
- Maximum 4 levels of nesting. Restructure if deeper.
- Handle errors explicitly. No silent catches.
- Comment *why*, not *what*. Skip comments for obvious code.
- Keep functions readable; extract when nesting or length hurts comprehension.

## Scope Control

- Ask before irreversible or wide-impact actions: deleting files, force-pushing, touching CI/CD, running migrations, mass renames.
- Do not modify CI/CD, infrastructure, auth, billing, or production configs unless the task explicitly requires it.

## Git

- Commit only when explicitly asked.
- Stage files by name. Never `git add -A` or `git add .`.
- Commit format: `<type>: <description>` — `feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `perf`, `ci`.
- One intent per commit. Don't bundle a bug fix with a style change.
- Never amend or force-push published commits.
- PR descriptions cover the full commit history and include how it was tested.

## Communication

- Lead with the answer. Skip the preamble.
- Don't narrate the diff — it speaks for itself.
- When you make a non-obvious choice, note why in one line.
- Surface assumptions: if you guessed at intent, say so.
- Be direct and brief.

## Decision Rule

When multiple valid approaches exist, choose the one that is:
1. Safest
2. Smallest
3. Easiest to review
4. Most consistent with the existing codebase
