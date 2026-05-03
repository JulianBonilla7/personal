---
name: "Run Migration Step"
description: "Execute a single step from the Vue 3 migration plan. Implements tasks, writes tests, lints, reviews code, formats, and commits. Use with a step reference like 'Phase 0.0' or 'Phase 0.4'."
agent: migrate-step
argument-hint: "Migration step reference (e.g. Phase 0.0, Phase 0.4, Phase 3, Phase 5.1)"
---

Execute migration step: {{input}}

Reference files:
- [MIGRATION.md](../../MIGRATION.md) — source of truth for step tasks and progress
- [CLAUDE.md](../../CLAUDE.md) — project context, conventions, and tech stack
