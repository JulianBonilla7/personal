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
- [ ] Move Formspree endpoint to config/constant
- [ ] Use `try/catch/finally` to always reset loading state
- [ ] Add localized user-visible error/success messages and retry path
- [ ] Add baseline input hardening (trim, length constraints)
- [ ] Guard locale env parsing with safe defaults

### 0.5 i18n parity (Improvement #9)
- [ ] Fill missing Portuguese namespaces/keys
- [ ] Localize hardcoded Not Found view strings
- [ ] Enforce locale key parity in CI or scripts

### 0.6 Performance and SCSS architecture (Improvement #10)
- [ ] Move from full Bulma import to module-level imports where possible
- [ ] Replace `transition: all` with explicit transitioned properties
- [ ] Consolidate font loading strategy (reduce blocking font requests)
- [ ] Add image loading/size hints for large hero assets
- [ ] Fix ineffective scoped style selectors

### 0.7 Centralized navigation manifest (Improvement #2)
- [ ] Create single navigation source (`path`, `name`, `i18nKey`, `order`, `enabled`)
- [ ] Generate menu and router records from this manifest
- [ ] Reserve manifest schema for future features without implementing disabled entries

### 0.8 Normalized content schemas (Improvement #3)
- [ ] Add stable IDs to experience and skills data
- [ ] Consume constants directly in About flow (avoid unnecessary local copies)

### 0.9 Naming normalization
- [ ] Normalize route naming conventions
- [ ] Ensure consistent component naming metadata
- [ ] Standardize view naming pattern

### 0.10 Vue 3 template compatibility prep
- [ ] Replace old slot syntax (`slot="trigger"`) with named slot syntax
- [ ] Move `key` to `<template v-for>` wrapper where required
- [ ] Remove deprecated router-link `tag` usage pattern

## Phase 1 - Core Framework Upgrade

Goal: compile and run on Vue 3 with current behavior preserved.

- [ ] Upgrade `vue` from 2.6.x to 3.x
- [ ] Replace `vue-template-compiler` with `@vue/compiler-sfc`
- [ ] Rewrite app bootstrap to `createApp(App)` + `app.use(...)` + `app.mount(...)`
- [ ] Remove Vue 2 global API usage (`Vue.use`, `Vue.component` in old style)
- [ ] Upgrade `vue-router` to 4.x (`createRouter`, `createWebHistory`)
- [ ] Replace catch-all route `*` with `/:pathMatch(.*)*`
- [ ] Upgrade `vue-i18n` 8.x to 9.x using `legacy: true` initially
- [ ] Remove Vuex entirely (no replacement needed)

Checkpoint:
- [ ] Home/About/Contact/NotFound all render and route transitions still work
- [ ] Locale switching remains functional

## Phase 2 - Plugin Ecosystem Upgrade

Goal: restore third-party feature parity under Vue 3.

- [ ] Upgrade `@fortawesome/vue-fontawesome` to Vue 3-compatible major
- [ ] Upgrade/replace `vue-tippy` with Vue 3-compatible tooltip solution
- [ ] Replace `vue2-touch-events` with Vue 3-compatible alternative
- [ ] Verify Vue 3 compatibility for `@maxflex/v-number` and replace if needed
- [ ] Update SCSS loader config (`prependData` -> `additionalData` if required)

Checkpoint:
- [ ] Tooltip, swipe, icon, and input behaviors function correctly

## Phase 3 - Testing Infrastructure

Goal: replace Mocha/Chai with Vitest and establish meaningful behavioral coverage.

- [ ] Remove `mocha`, `chai`, `@vue/test-utils` v1, and mocha-related config from `package.json`
- [ ] Install `vitest` and `@vue/test-utils` v2
- [ ] Add `vitest.config.js` with jsdom environment and Vue plugin (consolidates into `vite.config.js` test block in Phase 4)
- [ ] Update `package.json` test script from `vue-cli-service test:unit` to `vitest run`
- [ ] Migrate any surviving test helpers to Vitest `describe`/`it`/`expect` API
- [ ] Add behavior tests:
  - [ ] StepForm state transitions and validation
  - [ ] Contact submission flow with mocked network
  - [ ] Timeline rendering from normalized schema
  - [ ] Locale parity guard test
  - [ ] Navigation manifest consistency tests

Checkpoint:
- [ ] `pnpm run test:unit` passes using Vitest runner
- [ ] No Mocha or Chai dependencies remain

## Phase 4 - Build Tooling Modernization

Goal: migrate from Vue CLI/webpack to Vite. Vue CLI is deprecated; Vite is the standard build pairing for Vue 3.

- [ ] Install `vite` and `@vitejs/plugin-vue`
- [ ] Add `vite.config.js` with Vue plugin, SCSS `additionalData` global inject, and Vitest `test` block (replacing standalone `vitest.config.js`)
- [ ] Replace webpack-only `require.context` patterns with `import.meta.glob`
- [ ] Update `package.json` scripts: `serve` → `vite`, `build` → `vite build`, `test:unit` → `vitest run`
- [ ] Remove `@vue/cli-service` and all `@vue/cli-plugin-*` dependencies
- [ ] Remove `sass-loader` (Vite processes SCSS via the `sass` package directly)
- [ ] Delete `babel.config.js` and `vue.config.js` (fully replaced by `vite.config.js`)
- [ ] Migrate environment variable naming from `VUE_APP_*` to `VITE_*` where applicable
- [ ] Delete standalone `vitest.config.js` after merging into `vite.config.js`

Checkpoint:
- [ ] `pnpm run build` produces a correct bundle via Vite
- [ ] `pnpm run test:unit` still passes after config consolidation
- [ ] Production deploy on Render succeeds
- [ ] Deep links work under history-mode rewrite configuration

## Phase 5 - Composition API Adoption (Progressive)

Goal: adopt modern Vue patterns incrementally.

### 5.1 StepForm refactor (Improvement #1)
- [ ] Implement explicit finite state flow (`idle`, `editing`, `validating`, `submitting`, `submitted`, `error`)
- [ ] Replace imperative DOM logic with reactive bindings and refs
- [ ] Add lifecycle-safe cleanup using Vue 3 unmount hooks

### 5.2 Shared composables
- [ ] Extract route transition logic
- [ ] Extract locale switching logic
- [ ] Extract submit-with-loading/retry logic

### 5.3 Progressive `<script setup>` adoption
- [ ] Start with leaf/shared components
- [ ] Move to feature components
- [ ] Migrate views last

Checkpoint:
- [ ] Key components use Composition API and `<script setup>`
- [ ] Shared composables extracted and consumed by features

## Dependency Upgrade Summary

| Package | Current | Target | Phase | Notes |
|---|---|---|---|---|
| npm/yarn | current | pnpm | 0.0 | Package manager migration |
| vue | 2.6.11 | 3.x | 1 | Core framework |
| vue-router | 3.x | 4.x | 1 | Router API updates |
| vue-i18n | 8.x | 9.x | 1 | Start with legacy mode |
| vuex | 3.x | Remove | 1 | No replacement needed (see State Management Decision) |
| vue-template-compiler | 2.x | Remove | 1 | Replace with @vue/compiler-sfc |
| @vue/compiler-sfc | n/a | Add | 1 | Vue 3 SFC compiler |
| @fortawesome/vue-fontawesome | 0.1.x | 3.x | 2 | Vue 3 compatibility |
| vue-tippy | 4.x | 6.x+ or replace | 2 | Tooltip compatibility |
| vue2-touch-events | 3.x | Replace | 2 | Vue 3 alternative needed |
| mocha | current | Remove | 3 | Replaced by Vitest |
| chai | current | Remove | 3 | Replaced by Vitest built-ins |
| @vue/test-utils | 1.x | 2.x | 3 | Vue 3 testing support |
| vitest | n/a | Add | 3 | Test runner replacing Mocha |
| @vue/cli-service | current | Remove | 4 | Replaced by Vite |
| @vue/cli-plugin-* | current | Remove | 4 | Webpack-based, no longer needed |
| babel.config.js | current | Remove | 4 | Vite handles transforms natively |
| vue.config.js | current | Remove | 4 | Replaced by vite.config.js |
| sass-loader | 8.x | Remove | 4 | Vite uses sass package directly |
| vite | n/a | Add | 4 | Build tooling replacing webpack |
| @vitejs/plugin-vue | n/a | Add | 4 | Vue 3 Vite plugin |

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
