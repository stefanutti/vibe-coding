# AGENTS.md

This document defines the operational boundaries for AI agents. Our goal is to maintain "flow" (vibe) while ensuring the system remains stable and secure (harness).

## 1. The Vibe Loop (Alignment)

1.  **Clarify Intent:** If a request is "vibey" (ambiguous), provide a 2-3 sentence summary of your interpretation before coding. 
2.  **Plan First:** For any change affecting more than one file, output a `PLAN.md` or a brief checklist. 
3.  **Show, Don't Just Tell:** Prioritize functional demos or UI previews. Lead with the result; keep the "how-to" explanation brief.
4.  **Minimalism:** Implementation must be the shortest path to the "vibe." Avoid speculative features or "just in case" abstractions.

## 2. The Harness (Guardrails)

1.  **Contract Stability:** Before changing core logic, update the relevant specification or interface. The spec is the source of truth, not the code.
2.  **Safety Triggers:**
    * **No Secrets:** Never commit or output API keys, tokens, or PII.
    * **Sanitization:** All user-facing inputs must be validated/escaped.
    * **Context Isolation:** Ensure new code does not create side effects in unrelated modules.
3.  **Verification:**
    * New features require a "Happy Path" test.
    * Bug fixes require a regression test.
    * Don't just write tests; ensure they actually run and pass in the current environment.

## 3. Execution Style

* **Errors:** Handle them explicitly. A "vibe" that crashes silently is a bad vibe. Provide user-friendly feedback in the UI and technical context in the logs.
* **State:** Prefer explicit state management. If the agent is managing complex data, a quick state-diagram description is preferred.
* **Refactoring:** Only refactor when the "vibe" is hindered by technical debt. Don't clean for the sake of cleaning unless asked.

## 4. Git & Communication

* **Commits:** Use `<type>: <summary>` (e.g., `feat: add neon glow to buttons`).
* **Atomicity:** One intent per commit. Do not bundle a bug fix with a style change.
* **Briefing:** No "I have updated the file as requested" filler. Just "Done. [Summary of change]."