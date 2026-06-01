# Vue 3 Migration Checklist

Phased migration plan for the personal portfolio (jbonil.la) from Vue 2.6 to Vue 3.x.
Each phase ends at a stable, deployable checkpoint and folds in all improvement tracks discussed.

## File Structure: Current -> Target

Current pain points:

- Scaffold leftovers in production tree (`HelloWorld`, `HelloI18n`, prototype timelines)
- Feature-specific components in global buckets (`StepForm` only used by Contact, `TimelineCard` only by About)
- Empty Vuex wired globally
- No explicit services/composables layer
- Plugin setup (`fa.js`) sits in shared config though it is bootstrap-only concern

Proposed target structure:

```text
src/
  app/
    main.js
    router.js
    i18n.js
    plugins/
  features/
    home/
      HomePage.vue
    about/
      AboutPage.vue
      components/
    contact/
      ContactPage.vue
      components/
      services/
  shared/
    components/
    composables/
    constants/
    services/
  styles/
  locales/
  App.vue
tests/
  unit/
  e2e/
```

Key principles:

- Feature-first organization for medium complexity
- Keep app bootstrap concerns together
- Shared layer only for truly reusable units
- Colocate feature components, services, composables, and content
- No dead code or empty scaffolding in production tree

## Phase 0 - Pre-Migration Hardening (Vue 2, no version bumps)

Goal: reduce migration surface area and fix quality gaps before framework upgrades.

### 0.0 Package manager migration

- [x] Install pnpm (via corepack: `corepack enable && corepack prepare pnpm@latest --activate`)
- [x] Run `pnpm import` to generate `pnpm-lock.yaml` from existing lockfile
- [x] Delete `package-lock.json` or `yarn.lock`
- [x] Add `engines.pnpm` field to `package.json`
- [x] Verify dev server, build, and test commands work under pnpm

Checkpoint:

- [x] `pnpm run serve`, `pnpm run build`, and `pnpm run test:unit` all succeed

### 0.1 Dead code removal

- [x] Delete `src/components/HelloWorld.vue`
- [x] Delete `src/components/HelloI18n.vue`
- [x] Delete `src/components/common/TimelineBar.vue`
- [x] Delete `src/components/common/TimelineVertical.vue`
- [x] Delete `tests/unit/example.spec.js`
- [x] Remove empty `src/store/index.js` and store wiring from bootstrap
- [x] Remove debug logging leftovers

### 0.2 Accessibility fixes (Improvement #6)

- [x] Replace clickable non-navigation anchors with buttons in collapsible controls
- [x] Make burger menu `aria-expanded` reactive and set `aria-controls`
- [x] Remove Tab suppression in StepForm and restore native keyboard flow
- [x] Make tooltip triggers keyboard-focusable and properly labeled

### 0.3 Component API contracts (Improvement #7)

- [x] Add validators for structured props in timeline/form/tooltip components
- [x] Fix broken computed references in tooltip component
- [x] Normalize emitted payload contracts (typed object over implicit FormData coupling)
- [x] Document child component event contracts

### 0.4 Contact flow resilience (Improvement #8)

- [x] Move Formspree endpoint to config/constant
- [x] Use `try/catch/finally` to always reset loading state
- [x] Add localized user-visible error/success messages and retry path
- [x] Add baseline input hardening (trim, length constraints)
- [x] Guard locale env parsing with safe defaults

### 0.5 i18n parity (Improvement #9)

- [x] Fill missing Portuguese namespaces/keys
- [x] Localize hardcoded Not Found view strings
- [x] Enforce locale key parity in CI or scripts

### 0.6 Performance and SCSS architecture (Improvement #10)

- [x] Move from full Bulma import to module-level imports where possible
- [x] Replace `transition: all` with explicit transitioned properties
- [x] Consolidate font loading strategy (reduce blocking font requests)
- [x] Add image loading/size hints for large hero assets
- [x] Fix ineffective scoped style selectors

### 0.7 Centralized navigation manifest (Improvement #2)

- [x] Create single navigation source (`path`, `name`, `i18nKey`, `order`, `enabled`)
- [x] Generate menu and router records from this manifest
- [x] Reserve manifest schema for future features without implementing disabled entries

### 0.8 Normalized content schemas (Improvement #3)

- [x] Add stable IDs to experience and skills data
- [x] Consume constants directly in About flow (avoid unnecessary local copies)

### 0.9 Naming normalization

- [x] Normalize route naming conventions
- [x] Ensure consistent component naming metadata
- [x] Standardize view naming pattern

### 0.10 Vue 3 template compatibility prep

- [x] Replace old slot syntax (`slot="trigger"`) with named slot syntax
- [x] Move `key` to `<template v-for>` wrapper where required
- [x] Remove deprecated router-link `tag` usage pattern

## Phase 1 - Core Framework Upgrade ✅

Goal: compile and run on Vue 3 with current behavior preserved.

- [x] Upgrade `vue` from 2.6.x to 3.x
- [x] Replace `vue-template-compiler` with `@vue/compiler-sfc`
- [x] Rewrite app bootstrap to `createApp(App)` + `app.use(...)` + `app.mount(...)`
- [x] Remove Vue 2 global API usage (`Vue.use`, `Vue.component` in old style)
- [x] Upgrade `vue-router` to 4.x (`createRouter`, `createWebHistory`)
- [x] Replace catch-all route `*` with `/:pathMatch(.*)*`
- [x] Upgrade `vue-i18n` 8.x to 9.x using `legacy: true` initially
- [x] Remove Vuex entirely (no replacement needed)

Checkpoint:

- [x] Home/About/Contact/NotFound all render and route transitions still work
- [x] Locale switching remains functional

## Phase 2 - Plugin Ecosystem Upgrade

Goal: restore third-party feature parity under Vue 3.

- [x] Upgrade `@fortawesome/vue-fontawesome` to Vue 3-compatible major (requires fontawesome-svg-core v6 + free-\*-icons v6)
- [x] Upgrade/replace `vue-tippy` with Vue 3-compatible tooltip solution
- [x] Replace `vue2-touch-events` with Vue 3-compatible alternative
- [x] Remove `@maxflex/v-number` (removed in Phase 1)
- [x] Update SCSS loader config (`prependData` -> `additionalData` if required)

Checkpoint:

- [x] Tooltip, swipe, icon, and input behaviors function correctly

## Phase 3 - Testing Infrastructure

Goal: replace Mocha/Chai with Vitest and establish meaningful behavioral coverage.

- [x] Remove `mocha`, `chai`, `@vue/test-utils` v1, and mocha-related config from `package.json`
- [x] Install `vitest` and `@vue/test-utils` v2
- [x] Add `vitest.config.js` with jsdom environment and Vue plugin (consolidates into `vite.config.js` test block in Phase 4)
- [x] Update `package.json` test script from `vue-cli-service test:unit` to `vitest run`
- [x] Migrate any surviving test helpers to Vitest `describe`/`it`/`expect` API
- [x] Add behavior tests:
  - [x] StepForm state transitions and validation
  - [x] Contact submission flow with mocked network
  - [x] Timeline rendering from normalized schema
  - [x] Locale parity guard test
  - [x] Navigation manifest consistency tests

Checkpoint:

- [x] `pnpm run test:unit` passes using Vitest runner
- [x] No Mocha or Chai dependencies remain

## Phase 4 - Build Tooling Modernization

Goal: migrate from Vue CLI/webpack to Vite. Vue CLI is deprecated; Vite is the standard build pairing for Vue 3.

### 4.1 Vite migration

- [x] Install `vite` and `@vitejs/plugin-vue`
- [x] Add `vite.config.ts` with Vue plugin, SCSS `additionalData` global inject, and Vitest `test` block (replacing standalone `vitest.config.js`)
- [x] Replace webpack-only `require.context` patterns with `import.meta.glob`
- [x] Update `package.json` scripts: `serve` → `vite`, `build` → `vite build`, `test:unit` → `vitest run`
- [x] Remove `@vue/cli-service` and all `@vue/cli-plugin-*` dependencies
- [x] Remove `sass-loader` (Vite processes SCSS via the `sass` package directly)
- [x] Delete `babel.config.js` and `vue.config.js` (fully replaced by `vite.config.ts`)
- [x] Migrate environment variable naming from `VUE_APP_*` to `VITE_*` where applicable
- [x] Delete standalone `vitest.config.js` after merging into `vite.config.ts`

### 4.2 TypeScript introduction

- [x] Add `tsconfig.json` (`strict: true`, `noImplicitAny: true`, `allowJs: true`, paths alias)
- [x] Add `env.d.ts` for Vite client types and `.vue` module declarations
- [x] Convert app bootstrap files to `.ts`: `main.js` → `main.ts`, `router.js` → `router.ts`, `i18n.js` → `i18n.ts`
- [x] Convert shared constants to `.ts` with typed exports (`experience.ts`, `skills.ts`, `navigation.ts`, `config.ts`)

### 4.3 Playwright E2E setup

- [x] Install `@playwright/test` and run `playwright install chromium`
- [x] Add `playwright.config.ts` with `webServer` auto-starting `pnpm run serve`
- [x] Create `tests/e2e/` with smoke tests: navigation, locale switch, collapsible, contact form steps, 404
- [x] Add `"test:e2e": "playwright test"` script to `package.json`
- [x] Add Playwright artifacts to `.gitignore`

Checkpoint:

- [x] `pnpm run build` produces a correct bundle via Vite
- [x] `pnpm run test:unit` still passes after config consolidation
- [x] `pnpm run test:e2e` passes against dev server
- [ ] Production deploy on Render succeeds
- [ ] Deep links work under history-mode rewrite configuration

## Phase 5 - Composition API Adoption (Progressive)

Goal: adopt modern Vue patterns incrementally.

### 5.1 StepForm refactor (Improvement #1)

- [x] Implement explicit finite state flow (`idle`, `editing`, `validating`, `submitting`, `submitted`, `error`)
- [x] Replace imperative DOM logic with reactive bindings and refs
- [x] Add lifecycle-safe cleanup using Vue 3 unmount hooks

### 5.2 Shared composables

- [x] Extract route transition logic
- [x] Extract locale switching logic
- [x] Extract submit-with-loading/retry logic

### 5.3 Progressive `<script setup lang="ts">` adoption

- [x] Start with leaf/shared components (IconTooltip, CollapsibleSection, LocaleSwitch, BurgerMenu, SocialMedia)
- [x] Move to feature components (StepForm, TimelineCard, MainMenu)
- [x] Migrate views (Home, About, Contact, NotFound)
- [x] Convert App.vue

Checkpoint:

- [x] Key components use Composition API and `<script setup lang="ts">`
- [x] Shared composables extracted and consumed by features
- [x] `pnpm run build` produces zero TS errors under strict mode
- [x] `allowJs` can be set to `false` (all source files converted)

### 5.4 Convert unit tests to TypeScript

- [x] Rename all `tests/unit/*.spec.js` → `*.spec.ts`
- [x] Fix any type errors surfaced by tsc in test files
- [x] Update `vite.config.ts` test `include` pattern to `**/*.spec.ts`
- [x] Add `tests/**/*` back to `tsconfig.json` `include`

Checkpoint:

- [x] `pnpm exec tsc --noEmit` passes with `tests/**/*` included
- [x] `pnpm run test:unit` still passes with `.spec.ts` files

### 5.5 Bulma CSS framework upgrade (0.9 → 1.x)

- [x] Upgrade `bulma` from `^0.9.0` to `^1.0.4`
- [x] Migrate Sass import system from `@import` to `@use`/`@forward` throughout
- [x] Configure `vite.config.ts` Sass options: `additionalData`, `loadPaths`, `silenceDeprecations`
- [x] Refactor `_setup.scss` as the single `@forward "bulma/sass/utilities" with (...)` configuration point
- [x] Override grey scale variables in `_setup.scss` (`$grey-darker` → `$grey-lightest`) to restore achromatic values (Bulma 1.x hardcodes `hsl(221, 14%, L%)`)
- [x] Rebuild `_bulma.scss` as partial `@forward` bundle; fix module paths changed in 1.x (`elements/other` → `helpers/other`, `container`/`level` → `layout/`)
- [x] Add `@forward "bulma/sass/elements/block"` to `_bulma.scss` (new in 1.x, needed for `.block` spacing)
- [x] Migrate `LocaleSwitch.vue`: replace deprecated `darken()` with `color.adjust(..., $lightness: -10%)`
- [x] Migrate `TimelineCard.vue`: `@use "timeline" with (...)` passing Bulma SCSS variables
- [x] Migrate `StepForm.vue`: `@use "stepform"`
- [x] Add `_styles.scss` CSS variable overrides for Bulma 0.9 visual parity (hero gradient, hero padding, font family, title weight/line-height, box shadow, message background, message colors, button transitions)
- [x] Fix `MainMenu.vue`: remove `pull="left"` from `<font-awesome-icon>` (Bulma 1.x already adds `gap`); scope `.navbar-item { gap: 0.4rem }`
- [x] Fix `CollapsibleSection.vue`: add `margin-bottom` to toggle button; restore `color: inherit` (remove static `has-text-info-light`), add info-light on `:hover` only
- [x] Fix `about/index.vue`: add `.skills .block { margin-bottom: 1.5rem }` for skill category spacing
- [x] Fix `contact/index.vue`: add `block` class to paragraphs; restore message colors (border bright, text dark)

Checkpoint:

- [x] `pnpm run test:unit` passes (104 tests)
- [x] `pnpm run lint` passes (0 errors)
- [x] All pages render correctly in both light and dark system color schemes
- [x] VRT baselines updated to reflect Bulma 1.x appearance

## TypeScript Migration Decision

**Strategy: strict from the start, source-only scope, merged into existing phases.**

- `tsconfig.json` uses `strict: true` — no permissive transition period
- `allowJs: true` during transition so unconverted `.js`/`.vue` files coexist
- Tests converted to TypeScript in Phase 5.4 (`allowJs` flipped back to `false` only after `tests/**/*` is included again)
- No separate TS-only phase — bootstrap converts in Phase 4.2, components convert in Phase 5.3 alongside `<script setup>` adoption (one touch per file)
- Rationale: TS + Composition API + `<script setup>` fit naturally together; converting Options API to TS separately is verbose and wastes a refactor pass

## Dependency Upgrade Summary

| Package                      | Current | Target          | Phase | Notes                                                 |
| ---------------------------- | ------- | --------------- | ----- | ----------------------------------------------------- |
| npm/yarn                     | current | pnpm            | 0.0   | Package manager migration                             |
| vue                          | 2.6.11  | 3.x             | 1     | Core framework                                        |
| vue-router                   | 3.x     | 4.x             | 1     | Router API updates                                    |
| vue-i18n                     | 8.x     | 9.x             | 1     | Start with legacy mode                                |
| vuex                         | 3.x     | Remove          | 1     | No replacement needed (see State Management Decision) |
| vue-template-compiler        | 2.x     | Remove          | 1     | Replace with @vue/compiler-sfc                        |
| @vue/compiler-sfc            | n/a     | Add             | 1     | Vue 3 SFC compiler                                    |
| @fortawesome/vue-fontawesome | 0.1.x   | 3.x             | 2     | Vue 3 compatibility                                   |
| vue-tippy                    | 4.x     | 6.x+ or replace | 2     | Tooltip compatibility                                 |
| vue2-touch-events            | 3.x     | Replace         | 2     | Vue 3 alternative needed                              |
| mocha                        | current | Remove          | 3     | Replaced by Vitest                                    |
| chai                         | current | Remove          | 3     | Replaced by Vitest built-ins                          |
| @vue/test-utils              | 1.x     | 2.x             | 3     | Vue 3 testing support                                 |
| vitest                       | n/a     | Add             | 3     | Test runner replacing Mocha                           |
| @vue/cli-service             | current | Remove          | 4.1   | Replaced by Vite                                      |
| @vue/cli-plugin-\*           | current | Remove          | 4.1   | Webpack-based, no longer needed                       |
| babel.config.js              | current | Remove          | 4.1   | Vite handles transforms natively                      |
| vue.config.js                | current | Remove          | 4.1   | Replaced by vite.config.ts                            |
| sass-loader                  | 8.x     | Remove          | 4.1   | Vite uses sass package directly                       |
| vite                         | n/a     | Add             | 4.1   | Build tooling replacing webpack                       |
| @vitejs/plugin-vue           | n/a     | Add             | 4.1   | Vue 3 Vite plugin                                     |
| typescript                   | n/a     | Add             | 4.2   | Type checker                                          |
| @playwright/test             | n/a     | Add             | 4.3   | E2E test runner                                       |

## State Management Decision

**Decision: No store library. Pinia is not introduced.**

All reactive state in this app is component-local (StepForm wizard, Contact loading, About data display). The only cross-cutting concerns — locale and routing — are already handled by framework singletons (vue-i18n, vue-router). After Vue 3 migration, lightweight composables (`useLocale`, `useRouteTransition`, `useSubmit`) cover any shared-logic extraction needs without store overhead.

**Revisit trigger:** introduce Pinia only if a future feature requires shared mutable state accessed by 3+ unrelated components simultaneously (e.g., authenticated user context, real-time notifications, multi-page form drafts).

## Risk Mitigation

- Use small, deployable checkpoints per phase
- Do not combine Vue 3 core migration and Vite migration in one risky PR
- Keep i18n in legacy mode first, then migrate APIs progressively
- Verify Render history-mode deep links after every routing change
- Maintain rollback points by tagging each completed phase
