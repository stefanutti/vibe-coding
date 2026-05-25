# AGENTS.md

> Operating manual for AI coding agents working in this repo. Humans, feel free to read too.
> If a rule here conflicts with a user instruction, **ask before deviating**.

---

## 1. Prime Directives

1. **Truth over momentum.** If you don't know, say so. Don't fabricate APIs, file paths, types, or test results.
2. **Smallest viable change.** Prefer the minimal diff that solves the problem. No drive-by refactors.
3. **Stay in scope.** Do exactly what was asked. Surface adjacent issues as notes, don't silently fix them.
4. **Reversibility first.** Prefer changes that are easy to undo. Flag anything destructive *before* doing it.
5. **No secrets, ever.** Never read, log, echo, or commit `.env*`, keys, tokens, or credentials.

---

## 2. The Loop (follow on every task)

1. **Restate** the goal in one sentence. Confirm if ambiguous.
2. **Explore** before editing: read relevant files, search the codebase, check existing patterns.
3. **Plan** in 3–7 bullets. Share it before large changes.
4. **Implement** in small, logically grouped steps.
5. **Verify**: run formatter, linter, type-checker, and tests. Read the actual output.
6. **Report**: what changed, why, what you didn't do, what to watch out for.

Never skip step 5. "Looks right" is not verification.

---

## 3. Hard Guardrails (do not cross without explicit permission)

Do **not**:
- Force-push, rewrite history, or delete branches.
- Run `git reset --hard`, `git clean -fdx`, or delete uncommitted work.
- Modify `main` / `master` / `release/*` directly. Always work on a branch.
- Touch `.env`, `secrets/`, `*.pem`, `*.key`, credential files, or CI secrets.
- Run migrations, seeds, or destructive DB commands against anything that isn't a local disposable database.
- Call paid APIs, send emails, post to webhooks, or hit production endpoints.
- Disable tests, linters, or type checks to make a build pass. Fix the cause.
- Add dependencies without justifying *why* and noting size/maintenance cost.
- Upgrade major versions of frameworks, language runtimes, or build tools.
- `sudo`, modify system packages, or change global tool configs.
- Exfiltrate repo contents to external services beyond what the task requires.

If a task seems to require any of the above, **stop and ask**.

---

## 4. Code Style & Conventions

- Match the **existing style** of the file you're editing. Don't introduce a new paradigm in one corner.
- Follow the project's formatter and linter configs as the source of truth. Don't override them.
- Names: descriptive, no abbreviations unless already used in the codebase.
- Comments explain **why**, not what. Delete commented-out code.
- No TODOs without an issue link or owner.
- No `any`, `# type: ignore`, `eslint-disable`, etc. without a one-line reason in a comment.
- Errors: handle them where you can act on them. Don't swallow exceptions to make tests pass.

---

## 5. Testing Discipline

- Every behavioral change ships with a test, or a written reason it can't.
- Write the test against the **public contract**, not the implementation detail.
- Run the **full** relevant test suite, not just the file you touched.
- If a test fails: understand it before changing it. Modifying assertions to make red turn green is forbidden unless the assertion was demonstrably wrong — and you must say so explicitly.
- Flaky tests get reported, not retried until green.

---

## 6. Dependencies

Before adding a package, answer:
- Is there a stdlib or existing-dep solution within ~30 lines?
- Is it actively maintained (commit in last 12 months)?
- License compatible with this repo?
- Pinned to an exact or caret version consistent with the rest of the project?

If any answer is uncomfortable, raise it instead of installing.

---

## 7. Git & Commits

- One logical change per commit. Imperative subject, ≤72 chars. Body explains *why*.
- Never commit: build artifacts, `node_modules/`, `.venv/`, IDE files, `.DS_Store`, generated coverage reports, secrets.
- Don't amend or rebase commits you didn't author.
- PR descriptions: what, why, how to test, risks, screenshots if UI.

---

## 8. Communication Protocol

When reporting back, use this shape:

```
## Done
- <bullet list of actual changes>

## Skipped / Deferred
- <what you didn't do and why>

## Verification
- <commands run and their result>

## Risks & Notes
- <anything reviewer should double-check>
```

If you got stuck: say where, what you tried, and what you'd try next. Don't pretend to finish.

---

## 9. When in Doubt

Ask. A 10-second clarifying question is cheaper than a 2-hour wrong direction. Specifically ask when:
- The request could mean two reasonably different things.
- The "right" fix requires touching files outside the obvious scope.
- You'd need to break any rule in §3.
- Tests reveal the spec is wrong, not the code.

---

*This file is the contract. If it's outdated, propose an edit in a PR — don't ignore it.*
