# CLAUDE.md

## Quick Context
- Project: personal portfolio site for Julian Bonilla
- Domain: jbonil.la
- Hosting: Render (static SPA)
- Frontend: Vue 2 with history-mode routing
- Near-term milestone: migrate codebase to Vue 3.x
- Backend: none (contact submissions go to Formspree)

This repository is content-driven: most UI content comes from shared constants and locale files.

## Tech Stack
- Framework: Vue 2.6.11
- Build tooling: Vue CLI 5 (@vue/cli-service)
- Routing: vue-router 3 (history mode)
- State management: Vuex 3 (currently scaffolded, mostly unused)
- Internationalization: vue-i18n 8 + locale JSON files
- Styling: SCSS + Bulma 0.9 + custom partials
- Icons: Font Awesome 5 + Devicon
- HTTP: axios
- Tooltips/interactions: vue-tippy, vue2-touch-events
- Testing: Mocha + Chai + @vue/test-utils
- Linting/formatting: ESLint + Prettier

## Agent Quickstart
- Install dependencies: yarn or npm install
- Start dev server: npm run serve
- Build production bundle: npm run build
- Run unit tests: npm run test:unit
- Run lint checks: npm run lint
- Run i18n audit: npm run i18n:report

## Project Structure
- src/main.js: App bootstrap, plugin setup, root Vue instance
- src/App.vue: Root layout with header, route transition, and footer social links
- src/router/index.js: Route configuration and route meta ordering for transitions
- src/store/index.js: Vuex scaffold (currently empty)
- src/i18n.js: i18n initialization and locale loading from JSON files
- src/locales/: Translation resources (`en.json`, `es.json`, `pt.json`)
- src/views/: Page-level views (`home`, `about`, `contact`, `not-found`)
- src/components/common/: Reusable display components (timeline, collapsible, locale switch, tooltips)
- src/components/layout/: Header and menu layout components
- src/components/ui/: UI building blocks (burger menu, social media, step form)
- src/shared/constants/: Content data (`experience.js`, `skills.js`)
- src/shared/config/fa.js: Font Awesome icon registration
- src/styles/: SCSS architecture (variables, Bulma import, animations, component partials)
- tests/unit/: Unit test suite (currently mostly scaffold-level)

## Architecture Notes
- Route transition direction in src/App.vue depends on meta.order values in src/router/index.js.
- Global SCSS utilities are injected from vue.config.js via SASS prependData.
- Visual baseline is a dark Bulma hero layout (is-fullheight is-dark is-bold).
- About view reads skills and timeline data from src/shared/constants.
- Contact view submits directly to Formspree from the frontend.

## Key Conventions
- Text content should be localization-first: use locale keys, not hardcoded strings, in components.
- Shared static content should live in `src/shared/constants/` and be consumed by views/components.
- Keep style tokens in SCSS variables and avoid ad hoc inline styling.
- Prefer route metadata and centralized config to drive UI behavior (navigation and transitions).

## Known TODOs And Scope Notes
- Main roadmap item: migrate from Vue 2 to Vue 3.
- TimelineVertical.vue and TimelineBar.vue exist as prototype/unused timeline implementations.
- Vuex store is scaffolded but does not currently hold meaningful app state.
- Portfolio and Blog links are present in i18n/menu context but currently commented out in navigation.
- Existing unit tests are minimal and mostly inherited scaffold tests.

## Deployment Notes (Render)
- App is deployed as a static SPA on Render under custom domain jbonil.la.
- Since router mode is history, Render must be configured with a catch-all rewrite to index.html.
- No render.yaml is currently present; deployment settings are assumed to be managed in Render dashboard.
- Contact form backend is Formspree (https://formspree.io/f/mrgoldep).

## Five Major Code Improvements

### 1) Design Patterns: Refactor StepForm Into State-Driven Flow
- Category: Design Patterns
- Problem: src/components/ui/StepForm.vue mixes reactive state with imperative DOM access and global listeners, making behavior harder to reason about and test.
- Approach: Model the form as explicit states (editing, invalid, submitting, submitted), bind answers with reactive data, use form-native submit handling, and ensure listener teardown in lifecycle hooks.
- Expected impact: More predictable UX, easier tests, and smoother Vue 3 migration path.
- Effort: High

### 2) Architecture: Centralize Navigation And Route Metadata
- Category: Architecture
- Problem: Navigation concerns are split across menu component, router config, and locale files, creating drift risk.
- Approach: Create a single navigation manifest (path, route name, icon, i18n key, order, enabled) that drives both router records and menu rendering.
- Expected impact: Less duplication and fewer route/menu inconsistencies.
- Effort: Medium

### 3) Reusability: Normalize Timeline/Skills Content Schemas
- Category: Reusability
- Problem: About-page data flow is tightly coupled to specific array shapes and index-based rendering assumptions.
- Approach: Add stable IDs and normalized schema contracts in shared constants, then consume constants directly instead of copying into local component state when not needed.
- Expected impact: More reusable components and safer content updates.
- Effort: Medium

### 4) Clean Code: Remove Dead Paths And Tighten Contracts
- Category: Clean Code
- Problem: Debug/log leftovers, unused code paths, placeholder artifacts, and empty scaffolding increase noise and cognitive load.
- Approach: Enforce stricter lint rules for production, remove unused component surface area, normalize naming conventions, and either justify or remove unused scaffolding (including empty Vuex shell).
- Expected impact: Cleaner reviews, lower maintenance overhead, and better onboarding clarity.
- Effort: Low

### 5) Maintainability: Replace Scaffold Tests With Behavior Tests
- Category: Maintainability
- Problem: Test coverage does not protect core user flows (step form validation, contact submission behavior, i18n integrity, timeline rendering).
- Approach: Add focused unit/integration tests for critical flows, including locale key parity checks across en/es/pt files and mocked network calls for contact submission.
- Expected impact: Reduced regressions and higher confidence during refactors and Vue 3 migration.
- Effort: Medium
