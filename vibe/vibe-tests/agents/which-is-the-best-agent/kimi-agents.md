# AGENTS.md — Base Harness

Universal guardrails for all projects. Project-specific rules live in `docs/AGENTS-&lt;project&gt;.md`.

## Core Principles

1. **Spec-First** — Define contracts (inputs, outputs, errors) before implementation.
2. **Plan Before Execute** — Non-trivial changes need explicit plan + alignment.
3. **Minimal Change** — Smallest delta that satisfies requirements. No speculative abstractions.
4. **Security-First** — Validate at boundaries. Never hardcode secrets.

## Specification

Specs live close to code: docstrings, types, or `docs/specs/`. Update specs when requirements change—never let implementation drift silently.

## Testing

- Write tests that capture expected behavior.
- Tests must be isolated (no shared mutable state).
- Fix broken implementations, not tests (unless the test is wrong).

## Security Checklist

Before any commit:
- [ ] No hardcoded secrets, keys, or tokens.
- [ ] User input validated at system boundaries.
- [ ] SQL injection prevented (parameterized queries).
- [ ] XSS prevented (sanitized output).
- [ ] AuthN/AuthZ verified.
- [ ] Error messages don't leak internal state.

**If a security issue is found:** STOP → fix CRITICAL/HIGH → rotate exposed secrets → scan for similar patterns.

## Code Style

- Prefer immutability.
- Max 4 levels nesting; refactor if deeper.
- Explicit error handling—log context server-side, user-friendly messages in UI.
- Comment only non-obvious logic.