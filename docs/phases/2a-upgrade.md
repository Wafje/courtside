# Phase 2a: Upgrade to Nuxt 4 and current dependencies

**Goal:** an up-to-date stack where `nuxi dev`, build, lint and typecheck all work. **No behaviour
or feature changes.** Small visual differences are fine: a redesign is planned after this work.
**Depends on:** phase 1. **Branch:** `phase-2a-upgrade`. **Status:** done, except the manual PWA check on a phone (see below).

Do this before [phase 2b](2b-foundation.md), so the API layer and new components are written once,
in the Nuxt 4 structure.

## Versions (checked on npm, 2026-12-19)

| Package | Now | Target | Notes |
|---|---|---|---|
| Node | 24.11 | **≥ 24.15** | Nuxt 4.7 requires `^22.22.3 \|\| ^24.15.0 \|\| >=26`. (The `nuxi dev` hang is not Node-related: it also hangs on 24.24 with Nuxt 3.8.) |
| `nuxt` | 3.8.1 | 4.7.x | See migration steps below. |
| `vue`, `vue-router` | 3.3.8, 4.2.5 | follow Nuxt | Nuxt 4.7 depends on `vue ^3.5` and `vue-router ^5`; don't pin other versions. |
| `@nuxt/devtools` | 1.0.2 (`latest`) | 4.x, pinned | Nuxt no longer installs it itself; pin it instead of `latest`, or drop it. |
| `@kevinmarrec/nuxt-pwa` | 0.17.0 | **remove** | Deprecated on npm ("no longer supported"). |
| `@vite-pwa/nuxt` | – | 2.x | Replacement. Generate icons with `@vite-pwa/assets-generator` from `public/logo.png`. |
| `@nuxtjs/device` | 3.1.1 | 4.0.0 | Only used for the maps link. Upgrade, or drop it for a small user-agent check. |
| `tailwindcss` | 3.3.5 | 4.x | Config moves into CSS; use `@tailwindcss/vite` instead of PostCSS. |
| `autoprefixer`, `postcss` | 10.4, 8.4 | **remove** | Not needed with Tailwind 4 + Vite. |
| `@tailwindcss/forms` | 0.5.7 | 0.5.11, or remove | Not used yet (no forms). Re-add with the search box in phase 4. |
| `@headlessui/vue` | 1.7.16 | 1.7.23 | Only used for the team tabs. Little development lately; fine for now. |
| `@heroicons/vue` | 2.0.18 | 2.2.0 | |
| `@vueuse/core`, `@vueuse/nuxt` | 10.6.1 | 15.x | Not used yet; needed for favourites in phase 4. |
| `@vercel/analytics` | 1.1.1 | 2.x | 2.x ships a `@vercel/analytics/nuxt` entry: may replace `plugins/analytics.client.ts`. |
| `moment` | 2.29.4 | **remove** | Two call sites; replace with `Intl.DateTimeFormat('nl-BE')`. |
| `typescript` | 5.2.2 | latest 5.x / 6.x | TypeScript 7 is out, but check that `vue-tsc` supports it before moving to 7. |
| `vue-tsc` | – | 3.x | New: for `nuxi typecheck`. |
| `eslint` | 8.53 | 9.x / 10.x | `@nuxt/eslint` supports `^9 \|\| ^10`. |
| `@nuxtjs/eslint-config-typescript` | 12.1.0 | **remove** | Legacy `.eslintrc` config; replace with `@nuxt/eslint` (flat `eslint.config.mjs`). |

Package manager: stay on Yarn 1 (`yarn.lock`), the one the repo and Vercel already use.

## Steps

One commit per step; after each step run the checks under "Done when".

Progress: all steps done (`nuxi dev` works again since step 3).
Tailwind 4 result: same layout; colours shift slightly (new OKLCH palette) and table rows are 2 px tighter.
The team tabs' unused `ring-offset` classes were removed (in v4 they draw an outline). Keyboard focus
styling for the tabs is left for the redesign.

1. **Node:** install Node ≥ 24.15. Add `.nvmrc` and `"engines"` to `package.json`, update
   `.devcontainer/devcontainer.json`, and set the same version in the Vercel project settings.
2. **Remove `moment`:** format dates with `Intl.DateTimeFormat` in a small helper (phase 2b moves it to `utils/`).
3. **Nuxt 4:** follow the official upgrade guide (https://nuxt.com/docs/getting-started/upgrade);
   the Nuxt team provides a codemod for most steps. Changes that affect this app:
   - move `components/`, `layouts/`, `pages/`, `plugins/`, `assets/` into `app/` (`server/` and `public/` stay at the root);
   - `useFetch`/`useAsyncData`: `data` and `error` default to `undefined` instead of `null`, and `data`
     is a shallow ref. The phase 1 code uses `?.`/`??`, so it should cope; check every call site;
   - new TypeScript setup (project references): update `tsconfig.json` and remove `server/tsconfig.json` if the guide says so;
   - remove `experimental.watcher: 'parcel'` unless something still needs it.
4. **PWA:** swap `@kevinmarrec/nuxt-pwa` for `@vite-pwa/nuxt`, with the same name, colours and icons.
   The service worker changes, so check that an already-installed PWA updates (scope and start URL unchanged).
   *Done together with step 3:* the old module crashes `nuxt prepare` on Nuxt 4 (its bundled `sharp`
   binary fails to load), and `@nuxtjs/device` 3 is disabled on Nuxt 4, so both had to change at once.
   The manifest keeps the old URL (`/manifest.json`), start URL and colours; the service worker keeps `/sw.js`.
   Icons are the files the old module generated, now committed as `public/pwa-*.png`.
   `navigateFallback` must stay `null`: the SPA shell is served by Nitro, not precached, and a fallback
   to `/` makes the service worker fail at startup.
5. **Tailwind 4:** *(done manually: the upgrade tool fails to install here, a native dependency won't compile)*
   run the official upgrade tool (`npx @tailwindcss/upgrade`). It moves the config into
   `main.css` (`@import "tailwindcss"`, `@theme` for the Anton font) and renames some utilities
   (e.g. `shadow` → `shadow-sm`, default ring width). Remove `tailwind.config.js`, `postcss` and `autoprefixer`.
6. **ESLint:** replace `.eslintrc` with `@nuxt/eslint` and `eslint.config.mjs`, keep the existing rule choices
   (no trailing commas in arrays, etc.), and fix what it reports.
7. **The rest:** bump the remaining packages from the table; add `vue-tsc` and a `typecheck` script.
   *Done:* TypeScript 6.0 (the last version before the TypeScript 7 rewrite), `vue-tsc` 3, Headless UI 1.7.23,
   Heroicons 2.2, Vercel Analytics 2 (`inject()` unchanged). The first typecheck found 20 errors, all from
   untyped VBL data: fixed with minimal local interfaces, which phase 2b replaces with shared types.

## Done when

- `nuxi dev` starts on Node ≥ 24.15 (today it hangs on "Starting nuxt...").
- `nuxi build`, `eslint .` and `nuxi typecheck` run without errors.
- Click-through test passes: home → team → Ranking → match, plus the maps button (same flow as in phase 1).
- Home, team, ranking and match pages have no broken layout. Pixel parity is not required (redesign planned).
- The PWA installs, and an installed old version updates to the new one.
  *Checked in headless Chrome:* the manifest is served at `/manifest.json` and the service worker registers and
  activates at `/sw.js`. **Still to check by hand:** an already-installed copy on a phone updating after deploy.
- No `moment`, `@kevinmarrec/nuxt-pwa`, `autoprefixer` or `.eslintrc` left in the repo.

## Risks

- **Tailwind 4 visual changes:** compare screenshots before and after for broken layouts only.
- **PWA update:** users with the app installed run the old service worker until it updates; test this on a phone.
- **Vercel:** the Node version must match there too, or the deploy fails on Nuxt's engine check.
