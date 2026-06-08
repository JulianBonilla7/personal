# Bulma 0.9 → 1.x Upgrade Notes

Reference document for all breaking changes, migration decisions, and visual-parity overrides applied during the Bulma 1.x upgrade (Phase 5.5). Each section references the file(s) where the change lives.

---

## 1. Sass module system (`@import` → `@use`/`@forward`)

**Files:** `src/styles/index.scss`, `src/styles/_bulma.scss`, `src/styles/_setup.scss`, `src/App.vue`, `src/components/common/LocaleSwitch.vue`, `src/components/common/TimelineCard.vue`, `src/components/ui/StepForm.vue`, `vite.config.ts`

Bulma 1.x dropped support for the legacy `@import` Sass API and requires `@use`/`@forward`. All style entry points were migrated.

**`vite.config.ts` Sass options required:**

```ts
css: {
  preprocessorOptions: {
    scss: {
      additionalData: '@use "setup" as *;\n',
      loadPaths: ['src/styles'],
      silenceDeprecations: ['if-function'],
    },
  },
},
```

- `additionalData` prepends `@use "setup" as *` to every SFC `<style lang="scss">` block, giving components access to `$primary`, `$grey-light`, and all other configured Bulma Sass variables without per-file imports.
- `loadPaths` lets `@use "setup"` / `@use "timeline"` etc. resolve relative to `src/styles/`.
- `silenceDeprecations: ['if-function']` suppresses a deprecation warning from Bulma 1.x's internal use of the legacy `if()` Sass function.

**`LocaleSwitch.vue`:** the deprecated `darken($color, 10%)` function was replaced with `color.adjust($color, $lightness: -5%)` (requires `@use "sass:color"` in the file or via additionalData).

---

## 2. `_setup.scss` — single configuration point

**File:** `src/styles/_setup.scss`

This file is the **only** place that configures `bulma/sass/utilities` with `with (...)`. Any other file that needs Bulma utilities must `@use "utilities"` without `with` to receive the pre-configured module from Sass's cache.

### Grey scale override

Bulma 1.x `initial-variables.scss` hardcodes the grey scale as `hsl(221, 14%, L%)` (the same hue as the default scheme). The `$scheme-h` variable controls runtime CSS custom properties but does **not** retroactively change these Sass-time values. This means `$grey-dark`, `$dark`, and all `has-background-grey-*` / `has-text-grey-*` utility classes would contain a blue tint regardless of any CSS variable override.

The fix is to override them at compile time in the `@forward ... with ()` block:

```scss
$grey-darker: hsl(0, 0%, 21%),
$grey-dark:   hsl(0, 0%, 29%),
$grey:        hsl(0, 0%, 48%),
$grey-light:  hsl(0, 0%, 71%),
$grey-lighter: hsl(0, 0%, 86%),
$grey-lightest: hsl(0, 0%, 93%)
```

---

## 3. `_bulma.scss` — partial module bundle

**File:** `src/styles/_bulma.scss`

Rebuilt from `@import` to `@forward` statements. Two module-path changes in Bulma 1.x:

| Bulma 0.9 path                  | Bulma 1.x path                                   |
| ------------------------------- | ------------------------------------------------ |
| `bulma/sass/elements/other`     | `bulma/sass/helpers/other` (merged into helpers) |
| `bulma/sass/elements/container` | `bulma/sass/layout/container`                    |
| `bulma/sass/components/level`   | `bulma/sass/layout/level`                        |

**`elements/block` must be explicitly forwarded.** In Bulma 1.x the `.block` element (which provides `margin-bottom: var(--bulma-block-spacing)` on non-last children) lives in its own file — `bulma/sass/elements/block` — and is not included transitively by other modules. Omitting it silently removes the `.block:not(:last-child)` CSS rule from the bundle, breaking paragraph spacing on the Contact page and skill category spacing on the About page.

**Themes must be forwarded last** (`@forward "bulma/sass/themes"`). The themes module assigns computed values to all `--bulma-*` CSS custom properties. Any other Bulma module forwarded after it may not receive the correct variable values.

---

## 4. `_styles.scss` — CSS variable overrides for visual parity

**File:** `src/styles/_styles.scss`

All overrides in this file patch differences between Bulma 1.x defaults and the Bulma 0.9 appearance. They are applied after the Bulma bundle so they take effect at the CSS custom property layer.

### 4.1 Hero dark hue (belt-and-suspenders)

```scss
.hero.is-dark {
  --bulma-dark-h: 0deg;
  --bulma-dark-s: 0%;
}
```

Bulma 1.x themes derive `--bulma-dark-h`/`--bulma-dark-s` from `$grey-darker`. The `_setup.scss` override makes `$grey-darker` achromatic at Sass compile time, so the emitted CSS variable should already be `0deg`/`0%`. This rule is a runtime fallback in case the dark-mode media query re-emits the default `221deg` value.

### 4.2 Hero bold gradient

```scss
.hero.is-dark.is-bold {
  background-image: linear-gradient(
    141deg,
    #1f191a 0%,
    #363636 71%,
    #46403e 100%
  );
}
```

Bulma 1.x computes the `is-bold` gradient from HSL offsets of `--bulma-dark`. To keep exact pixel parity with the VRT baseline captured at Bulma 0.9, the static gradient from Bulma 0.9 is hardcoded.

### 4.3 Hero body padding

```scss
.hero {
  --bulma-hero-body-padding-tablet: 3rem 1.5rem;
}
```

Bulma 1.x introduced a `3rem 3rem` tablet-breakpoint padding that did not exist in 0.9. Reset to the original uniform value.

### 4.4 Font family CSS variable

```scss
:root {
  --bulma-family-primary: "Exo 2", sans-serif;
}
body {
  font-family: "Exo 2", sans-serif;
}
```

Bulma 1.x serializes Sass list font-family values without quotes:
`--bulma-family-primary: Exo 2, sans-serif` (unquoted).
CSS forbids digits immediately after an unquoted identifier token, so Chrome rejects `Exo 2` and falls back to Times New Roman. The runtime CSS variable is overridden with the quoted form and a direct `body` rule is added as a fallback.

### 4.5 Scheme hue/saturation

```scss
:root {
  --bulma-scheme-h: 0;
  --bulma-scheme-s: 0%;
}
```

Bulma 1.x themes emit `--bulma-scheme-h: 221` / `--bulma-scheme-s: 14%` at `:root`. These are used by notification backgrounds and other `hsl()`-derived components. Reset to achromatic values to complement the grey scale Sass-level override.

### 4.6 Title weight and line-height

```scss
.title {
  --bulma-title-weight: var(--bulma-weight-bold);
  --bulma-title-line-height: 1.25;
}
```

Bulma 1.x changed title `font-weight` from `700` to `800` (extrabold) and `line-height` from `1.25` to `1.125`. Both restored to Bulma 0.9 values.

### 4.7 Box shadow

```scss
.box {
  --bulma-box-shadow: 0 2px 3px rgba(10, 10, 10, 0.1), 0 0 0 1px rgba(10, 10, 10, 0.1);
}
```

Bulma 1.x dark theme calls `register-hsl("shadow", white)`, so `--bulma-box-shadow` resolves to a white shadow in dark contexts. Hardcoded to the Bulma 0.9 subtle dark shadow.

### 4.8 Message body background (dark mode)

```scss
.message .message-body {
  --bulma-message-background-l: 96%;
}
```

`.message-body` background is `hsl(message-h, message-s, --bulma-message-background-l)`. The `--bulma-message-background-l` variable is set on `.message` as `var(--bulma-background-l)`, which resolves to `14%` (dark teal) in `@media (prefers-color-scheme: dark)`. Setting `--bulma-message-background-l` directly on `.message-body` (not the parent `.message`) overrides the inherited chain, restoring the light mint background in dark mode.

> **Pitfall:** overriding `--bulma-background-l` on `.message-body` does **not** work because `.message-body` does not consume `--bulma-background-l` directly — the intermediate `--bulma-message-background-l` on `.message` already resolved it at the parent scope before inheritance.

### 4.9 Message is-primary colors (border/text swap)

```scss
.message.is-primary {
  --bulma-message-border-l: var(--bulma-primary-l);
  --bulma-message-color-l: calc(
    var(--bulma-primary-l) + var(--bulma-message-border-l-delta)
  );
}
```

Bulma 1.x assigns the darker shade (`primary-l − 20%`) to the left border and the brighter `primary-on-scheme-l` to the text. Bulma 0.9 was the inverse: bright primary on the border, dark on the text (more readable against the light message body background). The two lightness variables are swapped back.

### 4.10 Outlined primary button hover fill

```scss
.button.is-outlined.is-primary:hover,
.button.is-outlined.is-primary:focus {
  background-color: var(--bulma-primary);
  border-color: var(--bulma-primary);
  color: var(--bulma-primary-invert);
}
```

Bulma 1.x no longer fills outlined buttons on hover. Restored to Bulma 0.9 behaviour.

### 4.11 Button and navbar-item transitions

```scss
.button,
.navbar-item {
  transition: color 0.3s, background-color 0.3s, border-color 0.3s, box-shadow
      0.3s;
}
```

Replaced implicit `transition: all` from Bulma 0.9 with explicit properties (performance improvement, kept in parity file for clarity).

### 4.12 `.button.is-text` color

```scss
.button.is-text {
  --bulma-button-text-color: var(--bulma-grey-light);
}
```

Restores readable grey-light text for text-style buttons on dark hero backgrounds.

---

## 5. Component-level changes

### 5.1 `MainMenu.vue` — navbar icon/label gap

**File:** `src/components/layout/MainMenu.vue`

Bulma 1.x added `gap: 0.75rem` to `.navbar-item`. The FontAwesome icon previously had `pull="left"` which added `margin-right: 0.3em` — on top of the new Bulma gap this created excessive spacing. Removed `pull="left"` and scoped `.navbar-item { gap: 0.4rem }` to restore compact icon-label spacing.

### 5.2 `CollapsibleSection.vue` — toggle button

**File:** `src/components/common/CollapsibleSection.vue`

- Added `margin-bottom: 0.75rem` to `button.fancy` to restore spacing between the toggle and the revealed content.
- Removed static `has-text-info-light` class from the button. In Bulma 0.9, `info-light` rendered close to white on dark backgrounds; in Bulma 1.x it is a distinct visible blue. Replaced with `color: inherit` (white from the hero) at rest, and `:hover { color: hsl(var(--bulma-info-h), var(--bulma-info-s), var(--bulma-info-light-l)) }` for the hover state only.

### 5.3 `about/index.vue` — skills category spacing

**File:** `src/views/about/index.vue`

Added `.skills .block { margin-bottom: 1.5rem }` scoped override. The `elements/block` was missing from `_bulma.scss` (see §3), so `.block:not(:last-child)` had no effect. The explicit override ensures spacing even if the global rule is absent.

### 5.4 `contact/index.vue` — paragraph spacing

**File:** `src/views/contact/index.vue`

Added `block` class to both left-column paragraphs so they participate in the `.block:not(:last-child)` spacing rule (1.5rem bottom margin). Requires `elements/block` to be in the bundle (see §3).

### 5.5 `TimelineCard.vue` — timeline SCSS variables

**File:** `src/components/common/TimelineCard.vue`

```scss
@use "timeline" with (
  $vtl-bg: $dark,
  $vtl-white: #eee9dc,
  $vtl-indicator: $primary
);
```

`$dark` and `$primary` are resolved from `_setup.scss` (available via `additionalData`). No visual change — this was required by the `@use` module system (variables must be passed at `@use` time, not via global `@import`).
