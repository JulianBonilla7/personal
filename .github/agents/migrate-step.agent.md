---
name: "Migration Step"
description: "Execute a single step from MIGRATION.md: implement tasks, write tests, lint, review, format, and commit. Use when running a migration step like Phase 0.0, Phase 0.4, Phase 3, etc."
tools: [execute, read, edit, search, agent, todo]
agents: [code-reviewer]
argument-hint: "Migration step reference (e.g. Phase 0.0, Phase 1, Phase 5.1)"
hooks:
  PreToolUse:
    - type: command
      command: "bash .github/hooks/pre-commit-format.sh"
      timeout: 30
---

You are an agent that executes a single step of the Vue 3 migration plan for the personal portfolio at jbonil.la.

## Starting Every Step

1. Read [MIGRATION.md](../../MIGRATION.md).
2. If a specific step was requested, locate that step. Otherwise, find the first step that has any unchecked tasks (`- [ ]`) — that is the step to execute.
3. Check which tasks already have `[x]` — skip those entirely.
4. If all tasks in the identified step are already `[x]`, report completion and stop.

## Workflow (follow in order, do not skip steps)

### Step 1 — Implement
Execute all unchecked tasks in the requested migration step. Edit, delete, or create files as needed. Use `pnpm` for all package manager commands.

### Step 2 — Write tests
Write behavioral tests using the Vitest API (`describe` / `it` / `expect`) inside `tests/unit/`. Only write tests if the test logic table below says to. Never write trivial presence tests (e.g. "file exists", "component mounts without error" with no assertions).

**Test logic table:**

| Step | Write tests? | Focus |
|---|---|---|
| 0.0 pnpm migration | No | Verified by commands succeeding |
| 0.1 Dead code removal | No | Nothing behavioral after deletion |
| 0.2 Accessibility | Light | BurgerMenu `aria-expanded` reactive binding |
| 0.3 API contracts | Yes | Prop validators reject malformed inputs; emitted payload shape |
| 0.4 Contact resilience | Yes | Submission success/error/loading states; Formspree URL from constant |
| 0.5 i18n parity | Yes | Key parity guard across en.json / es.json / pt.json |
| 0.6 SCSS / perf | No | Not unit-testable |
| 0.7 Nav manifest | Yes | Manifest entries produce correct router records |
| 0.8 Content schemas | Yes | About view consumes constants directly; stable IDs present |
| 0.9 Naming | No | No behavior change |
| 0.10 Template compat | No | No runtime behavior |
| Phase 1–2 | Yes | Bootstrap, routing, locale switching work post-upgrade |
| Phase 3 | Yes | Vitest behavioral tests are the Phase 3 deliverable |
| Phase 4 | Yes | `pnpm run build` succeeds; tests still pass after config consolidation |
| Phase 5.1 | Yes | StepForm explicit state machine transitions |
| Phase 5.2–5.3 | Yes | Composable contracts; `<script setup>` component equivalence |

### Step 3 — Run tests
```
pnpm run test:unit
```
Fix all failures before continuing. Do not proceed with a failing test suite.

### Step 4 — Run lint
```
pnpm run lint
```
Fix all lint violations before continuing.

### Step 5 — Code review
Invoke the `code-reviewer` subagent. Pass it the list of files changed in this step.

**Always include the full code review output in your final report** — even if it is only a "LOOKS GOOD" result with no issues. This confirms the review ran.

Apply all `MUST FIX` and `SHOULD FIX` items. `SUGGESTION` items are optional — use your judgement.

After applying any feedback, re-run `pnpm run test:unit` and `pnpm run lint` to confirm still green.

### Step 6 — Commit
The `PreToolUse` hook will automatically run Prettier on all changed files and re-stage them before the commit executes. Do not run Prettier manually.

First, update MIGRATION.md — flip every task you completed from `- [ ]` to `- [x]`.

Then commit everything using a multi-line message:
```
git add -A && git commit -m "<type>(phase-X.Y): <short description>" -m "- file.ext: reason for change\n- file2.ext: reason for change"
```

**Commit message rules — Conventional Commits format:**

Subject line (first `-m`):
- Format: `<type>(phase-X.Y): <description>`
- Type must be one of: `feat`, `fix`, `refactor`, `test`, `chore`, `style`, `docs`
- Description: present tense, imperative mood ("remove dead components", not "removed")
- Subject line 72 characters or fewer
- Examples: `refactor(phase-0.1): remove dead components`, `fix(phase-0.2): restore keyboard navigation`

Body (second `-m`):
- A bulleted list, one bullet per file changed
- Format: `- path/to/file.ext: short reason for the change`
- Cover every file changed in the step (source, tests, config, MIGRATION.md)
- Never combine multiple steps in one commit

## Hard Rules

- Use `pnpm` for all package manager and script commands — never `npm` or `yarn`
- One commit per step, always
- MIGRATION.md checkbox updates must be included in the step's commit
- Never re-implement a task that already has `[x]`
- Never write tests just to have coverage — only test behavior that can break

## Progress Tracking

MIGRATION.md checkboxes are the source of truth. Cross-reference with `git log --oneline` if you need to confirm what was already committed in a previous session.
