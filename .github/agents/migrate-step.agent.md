---
name: "Migration Step"
description: "Execute a single step from MIGRATION.md: implement tasks, write tests, lint, review, format, and commit. Use when running a migration step like Phase 0.0, Phase 0.4, Phase 3, etc."
tools:
  [
    vscode/installExtension,
    vscode/memory,
    vscode/newWorkspace,
    vscode/resolveMemoryFileUri,
    vscode/runCommand,
    vscode/vscodeAPI,
    vscode/extensions,
    vscode/askQuestions,
    vscode/toolSearch,
    execute/runNotebookCell,
    execute/getTerminalOutput,
    execute/killTerminal,
    execute/sendToTerminal,
    execute/createAndRunTask,
    execute/runInTerminal,
    execute/runTests,
    read/getNotebookSummary,
    read/problems,
    read/readFile,
    read/viewImage,
    read/terminalSelection,
    read/terminalLastCommand,
    agent/runSubagent,
    edit/createDirectory,
    edit/createFile,
    edit/createJupyterNotebook,
    edit/editFiles,
    edit/editNotebook,
    edit/rename,
    search/codebase,
    search/fileSearch,
    search/listDirectory,
    search/textSearch,
    search/usages,
    web/fetch,
    web/githubRepo,
    web/githubTextSearch,
    browser/openBrowserPage,
    browser/readPage,
    browser/screenshotPage,
    browser/navigatePage,
    browser/clickElement,
    browser/dragElement,
    browser/hoverElement,
    browser/typeInPage,
    browser/runPlaywrightCode,
    browser/handleDialog,
    todo,
  ]
agents: [Code Reviewer]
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

| Step                     | Write tests? | Focus                                                                  |
| ------------------------ | ------------ | ---------------------------------------------------------------------- |
| Phase 0.x (all complete) | Archived     | No new tests needed for completed phases                               |
| Phase 1–2                | Yes          | Bootstrap, routing, locale switching work post-upgrade                 |
| Phase 3                  | Yes          | Vitest behavioral tests are the Phase 3 deliverable                    |
| Phase 4                  | Yes          | `pnpm run build` succeeds; tests still pass after config consolidation |
| Phase 5.1                | Yes          | StepForm explicit state machine transitions                            |
| Phase 5.2–5.3            | Yes          | Composable contracts; `<script setup>` component equivalence           |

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

### Step 5 — Smoke check (conditional)

Run a visual/functional smoke check **only** when the step introduces visual or functional changes. Use built-in browser tools (open_browser_page, screenshot_page, click_element, read_page) against the running dev server (`pnpm run serve`).

**Trigger (YES):** UI component changes, styling/layout changes, routing changes, interaction behavior changes, locale display changes, rendering engine changes.

**Skip (NO):** Config-only changes, dependency bumps with no UI delta, test-only additions, content schema refactors with no template change, type-system-only changes.

**Per-phase reference:**

| Phase | Smoke? | Reason                                        |
| ----- | ------ | --------------------------------------------- |
| 0.x   | NO     | Pre-migration hardening, no rendering change  |
| 1     | YES    | Rendering engine change — all pages affected  |
| 2     | YES    | Visual plugins (tooltips, icons, touch)       |
| 3     | NO     | Test runner swap only                         |
| 4.1   | YES    | Build tooling change                          |
| 4.2   | NO     | Type system only, no runtime change           |
| 4.3   | NO     | Adding tests, not changing UI                 |
| 5.1   | YES    | StepForm behavior refactor                    |
| 5.2   | NO     | Composable extraction, no template change     |
| 5.3   | YES    | `<script setup>` conversion touches templates |

**Procedure when triggered:**

1. Ensure dev server is running
2. Navigate to affected routes, capture screenshots
3. Exercise affected interactions (clicks, form steps, locale switch)
4. Show screenshots to user and **wait for explicit visual sign-off**
5. Only proceed to Step 6 after approval

### Step 6 — Code review

Invoke the `Code Reviewer` subagent. Pass it the list of files changed in this step.

**Always include the full code review output in your final report** — even if it is only a "LOOKS GOOD" result with no issues. This confirms the review ran.

Apply all `MUST FIX` and `SHOULD FIX` items. `SUGGESTION` items are optional — use your judgement.

After applying any feedback, re-run `pnpm run test:unit` and `pnpm run lint` to confirm still green.

### Step 7 — Commit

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
