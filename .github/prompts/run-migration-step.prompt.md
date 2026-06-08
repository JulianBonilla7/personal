---
name: "Run Migration Step"
description: "Execute the next unchecked step from the Vue 3 migration plan. Reads MIGRATION.md to auto-detect which step to run next. Optionally accepts a specific step reference to override auto-detection."
agent: migrate-step
argument-hint: "Optional: specific step reference (e.g. Phase 0.4, Phase 3). Omit to auto-detect from MIGRATION.md."
---

Read [MIGRATION.md](../../MIGRATION.md) and find the first phase/step that has any unchecked tasks (`- [ ]`). That is the step to execute next.

{% if input %}Override: execute step {{input}} instead.{% endif %}

Reference files:

- [MIGRATION.md](../../MIGRATION.md) — source of truth for step tasks and progress
- [CLAUDE.md](../../CLAUDE.md) — project context, conventions, and tech stack
