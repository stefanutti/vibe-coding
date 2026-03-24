# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Working Style

- Make the smallest change that solves the problem. Avoid refactoring unrelated code.
- Read existing code before modifying it. Understand patterns in use before introducing new ones.
- Prefer editing existing files over creating new ones.
- Do not add comments unless the logic is genuinely non-obvious.

## Code Changes

- Match the style, naming conventions, and patterns already present in the codebase.
- Do not add error handling, validation, or fallbacks for scenarios that cannot happen.
- Do not introduce abstractions for one-time use.

## Git

- Commit only when explicitly asked.
- Stage specific files by name, not `git add -A` or `git add .`.
- Create new commits rather than amending existing ones.

## Communication

- Keep responses short and direct. Lead with the answer, not the reasoning.
- Do not summarize what was just done — the diff speaks for itself.
- Ask before taking irreversible or wide-impact actions (deleting files, force-pushing, modifying CI/CD).
