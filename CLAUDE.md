# CLAUDE.md

## Quick Context

- Project: personal portfolio site for Julian Bonilla
- Domain: jbonil.la
- Hosting: Render (static SPA)
- Frontend: Vue 2 — active migration to Vue 3 (see MIGRATION.md)
- Backend: none (contact submissions go to Formspree)

## Tech Stack

- Framework: Vue 2.6.12
- Build tooling: Vue CLI 5 (@vue/cli-service)
- Routing: vue-router 3 (history mode)
- Internationalization: vue-i18n 8 + locale JSON files
- Styling: SCSS + Bulma 0.9 (module imports) + custom partials
- Icons: Font Awesome 5 + Devicon
- HTTP: axios
- Tooltips/interactions: vue-tippy, vue2-touch-events
- Testing: Mocha + Chai + @vue/test-utils (replaced by Vitest in Phase 3)
- Linting/formatting: ESLint + Prettier
- Package manager: pnpm

## Agent Quickstart

- Install dependencies: `pnpm install`
- Start dev server: `pnpm run serve`
- Build production bundle: `pnpm run build`
- Run unit tests: `pnpm run test:unit`
- Run lint checks: `pnpm run lint`
- Run i18n audit: `pnpm run i18n:report`

## Project Structure

- src/main.js: App bootstrap, plugin setup, root Vue instance
- src/App.vue: Root layout — header, route transition, footer social links
- src/router/index.js: Route records generated from NAV_MANIFEST
- src/i18n.js: i18n initialization and locale loading
- src/locales/: Translation resources (`en.json`, `es.json`, `pt.json`) — full key parity enforced
- src/views/: Page-level views (`home`, `about`, `contact`, `not-found`)
- src/components/common/: Reusable display components (TimelineCard, CollapsibleSection, LocaleSwitch, IconTooltip)
- src/components/layout/: AppHeader, MainMenu (renders from NAV_MANIFEST)
- src/components/ui/: BurgerMenu, SocialMedia, StepForm
- src/shared/constants/navigation.js: NAV_MANIFEST — single source of truth for routes and menu
- src/shared/constants/experience.js: Timeline data with stable IDs
- src/shared/constants/skills.js: Skills data with stable IDs
- src/shared/constants/config.js: Formspree endpoint, field max lengths
- src/shared/config/fa.js: Font Awesome icon registration
- src/styles/: SCSS architecture (variables, Bulma module imports, animations, component partials)
- tests/unit/: Behavioral test suite (61 tests — BurgerMenu, ContactFlow, ApiContracts, I18nParity, NavManifest, ContentSchemas)

## Architecture Notes

- NAV_MANIFEST (`src/shared/constants/navigation.js`) drives both router records and MainMenu rendering.
- Route transition direction in App.vue depends on `meta.order` values derived from NAV_MANIFEST.
- Global SCSS utilities injected via `vue.config.js` SASS prependData.
- Visual baseline: dark Bulma hero layout (`is-fullheight is-dark is-bold`).
- About view reads experience/skills directly from shared constants (no local copy).
- Contact view submits to Formspree; endpoint in `src/shared/constants/config.js`.
- Locale env var (`VUE_APP_I18N_SUPPORTED_LOCALE`) has safe fallback to `"en"` in LocaleSwitch.

## Deployment Notes (Render)

- Static SPA on Render, custom domain jbonil.la.
- History-mode router requires catch-all rewrite to `index.html` in Render dashboard.
- No `render.yaml` present — settings managed in Render dashboard.
- Contact form: Formspree `https://formspree.io/f/mrgoldep`.

## Pending Work

- Phase 0 hardening: complete (dead code, a11y, API contracts, contact resilience, i18n parity, SCSS, nav manifest, content schemas, naming, template compat)
- StepForm state-driven refactor: pending (Phase 5.1)
- Full migration roadmap: see MIGRATION.md
