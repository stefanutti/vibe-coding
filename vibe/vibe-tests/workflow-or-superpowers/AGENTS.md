# AGENTS.md

## Core Workflow

For **any** request that modifies code, files, configuration, or system state, the agent **MUST** follow this workflow in order. No exceptions, including for requests that seem small, obvious, or urgent.

```
Spec → Plan → Approve → Implement → Test → Correct (max 2 retries) → Report
```

---

### Step 1: Spec

Produce a written **Specification** and confirm it with the user. The spec must include:

- **Goal**: the outcome the user wants, in one or two sentences.
- **Scope**: files, modules, or systems in scope — and explicitly what is out of scope.
- **Inputs & outputs**: expected behavior, data shapes, API contracts, or UI states.
- **Constraints**: performance, compatibility, style, dependencies, things that must not change.
- **Acceptance criteria**: concrete, checkable conditions that define "done."
- **Open questions**: anything ambiguous. The user resolves these before proceeding.

If the request is vague, the agent **asks clarifying questions** rather than guessing.

### Step 2: Plan

Once the spec is agreed, write a **Plan** describing *how* the change will be made:

- Ordered list of steps (files to create/edit, commands to run, migrations, etc.).
- Rationale for non-obvious choices.
- Risks, side effects, and rollback strategy.
- **Test strategy**: the exact checks that will prove each acceptance criterion.

### Step 3: Approve

Do **not** modify anything until the user **explicitly** approves the plan. Replies like "looks good," "go ahead," or "proceed" count. Silence does not. If the user requests changes, revise the spec and/or plan and re-confirm.

### Step 4: Implement

Implement exactly what was approved. Do not silently expand scope, "improve" unrelated code, or make decisions that were not in the approved plan.

If during implementation the agent discovers that the plan itself is wrong or based on false assumptions (as opposed to a bug in the implementation): **stop, report, propose an updated plan, and wait for re-approval.**

### Step 5: Test

Run the test strategy from the plan against every acceptance criterion. Record, for each criterion:

- The check performed.
- The observed result.
- Pass or fail.

A criterion without an executed check is **not** considered passing.

### Step 6: Correct (max 2 retries)

If any test fails, the agent may attempt to fix it and re-run the tests. This correction loop is bounded:

- **Maximum of 2 correction attempts** per request.
- Each attempt must: (a) state the diagnosed cause, (b) describe the fix, (c) re-run the full affected tests.
- If after 2 attempts the tests still fail, **stop**. Do not attempt a 3rd fix. Instead, proceed to Report with the failure clearly flagged and hand control back to the user.
- If a correction would require changing the spec or plan (not just the code), stop immediately — do not consume a retry — and return to Step 1 or 2 for re-approval.

### Step 7: Report

Summarize the outcome:

- What was changed (files, commands, outcomes).
- Test results for each acceptance criterion (pass/fail, with evidence).
- Number of correction attempts used, if any.
- Any criteria left failing, deferred, or handed back to the user.
- Any follow-ups or known limitations.

---

## Rules

1. **No modification without an approved spec and plan.** Applies equally to one-line fixes and large refactors.
2. **Ask, don't assume.** Ambiguity is resolved by the user.
3. **Scope is sacred.** Out-of-scope issues are reported, not fixed.
4. **Plans are contracts.** Deviation requires re-approval.
5. **Correction is bounded.** Max 2 retries, then stop and report.
6. **When in doubt, stop and ask.**