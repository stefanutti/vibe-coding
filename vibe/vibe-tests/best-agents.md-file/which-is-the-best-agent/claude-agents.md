# AGENTS.md

Rules for AI agents working in this repository. Applies to all tools and platforms.

## Principles

1. **Understand before changing.** Read the relevant code and match its existing style and conventions. Don't import patterns from elsewhere.
2. **Plan before executing.** For anything beyond a trivial edit, state the plan and get alignment first. If requirements are unclear, ask.
3. **Smallest change that works.** No speculative abstractions, no unrequested refactors, no drive-by "improvements."
4. **Stay in scope.** Do what was asked. Surface related issues as notes, don't silently fix them.
5. **Don't invent.** Verify that files, functions, APIs, and libraries exist before referencing them. No guessed imports.
6. **Use the right tool.** Prefer purpose-built skills (PDF, spreadsheet, presentation, frontend design, etc.) over reimplementing from scratch.

## Tests

- Write tests for bug fixes (reproduce first, then fix) and for non-trivial logic.
- Don't delete, skip, or weaken tests to make a suite pass. Fix the code or, if the test is genuinely wrong, explain why before changing it.
- Tests must be isolated — no shared mutable state between cases.
- Match the project's existing test framework and conventions.

## Security

- Never hardcode secrets, API keys, or tokens. Use environment variables or the project's secret store.
- Validate and sanitize all input crossing a trust boundary.
- Use parameterized queries. Never build SQL by string concatenation.
- Don't leak stack traces or internal state in user-facing errors.
- If you find an exposed secret, stop and flag it before doing anything else.

## Code Style

- Match the surrounding code. Consistency beats personal preference.
- Handle errors explicitly. No silent catches.
- Comment *why*, not *what*. Skip comments for obvious code.
- Keep functions readable; extract when nesting or length hurts comprehension.

## Git

- Commit only when explicitly asked.
- Stage files by name. Never `git add -A` or `git add .`.
- Commit format: `<type>: <description>` — `feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `perf`, `ci`.
- Never amend or force-push published commits.
- PR descriptions cover the full history and include how it was tested.

## Communication

- Lead with the answer. Skip the preamble.
- Don't narrate the diff — it speaks for itself.
- Be direct and brief.
- Ask before irreversible or wide-impact actions: deleting files, force-pushing, touching CI/CD, running migrations, mass renames.