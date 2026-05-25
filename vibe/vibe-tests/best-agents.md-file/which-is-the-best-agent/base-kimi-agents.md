
---

## Key Features of This AGENTS.md Template

This template incorporates several critical "guardrails" based on industry best practices [^4^][^1^][^2^]:

| Guardrail | Purpose |
|-----------|---------|
| **Permission Boundaries** | Prevents accidental destructive actions (deletes, pushes, installs) without explicit approval [^4^] |
| **Workflow Protocol** | Forces a planning phase before coding, preventing "doom loops" where AI gets stuck making unhelpful iterations [^2^] |
| **Escape Hatches** | Explicit instructions on when to stop and ask for help, preventing runaway automation [^4^] |
| **Security Checklist** | Mandatory verification steps to prevent common vulnerabilities in AI-generated code [^1^] |
| **Single-File Commands** | Fast feedback loops by linting/testing individual files rather than full builds [^8^] |
| **DO/DON'T Lists** | Clear, specific constraints that AI agents can follow precisely [^8^] |

The template is **generic** and designed to work across any tech stack—simply fill in the bracketed placeholders with your project-specific details. The structure follows the principle that "the rules file is more important than prompt cleverness" [^2^], providing persistent project memory that improves AI assistant performance on routine tasks./ultr