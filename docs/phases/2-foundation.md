# Phase 2: Foundation

**Goal:** a codebase where an API change is a one-file fix, the tooling works, and every page
has loading and error states. No new features.
**Depends on:** phase 1.

## Tasks

### Upgrade
- [ ] Nuxt 3.8 → Nuxt 4 (`app/` folder layout). This also fixes `nuxi dev` hanging on Node 24.
- [ ] `@kevinmarrec/nuxt-pwa` (abandoned) → `@vite-pwa/nuxt`.
- [ ] `moment` → `Intl.DateTimeFormat` (or `date-fns`).
- [ ] Remove `experimental.watcher: 'parcel'` unless still needed.
- [ ] Fix ESLint (it fails with resolver errors today); move to `@nuxt/eslint` with flat config.
- [ ] Pin the Node version (`engines` + `.nvmrc`) and update `.devcontainer`.

### API layer
- [ ] Server routes under `server/api/vbl/` (they run on Vercel even with `ssr: false`):
  `clubs/[id]`, `teams/[id]/matches`, `poules/[id]`, `matches/[id]`, `matches/[id]/boxscore`, `search`.
- [ ] Each route turns the raw wisseq response into a typed model and **strips personal data**
  (`AccountInfo`, `GebDat`), see [../vbl-api.md](../vbl-api.md#privacy).
- [ ] Cache with Nitro `routeRules` / `cachedEventHandler`: standings and club data for hours,
  played matches for days, today's matches for about 30 s.
- [ ] One place for the token (today `"na"`), so phase 6 only changes that place.
- [ ] Shared types in `shared/types/vbl.ts`: `Club`, `Team`, `Poule`, `Standing`, `Match`, `BoxScore`, `MatchEvent`.

### Components and utils
- [ ] `utils/vbl.ts`: `parseScore`, `parseMatchDate`, `logoUrl`, `clubIdFromTeamId`, `encodeTeamId`.
  This replaces the duplicated `getImageUrl` / `convertDate` / `convertScore`.
- [ ] Components: `MatchCard`, `MatchHeader`, `TeamLogo`, `TeamLink`, `StandingsTable`, `BoxScore`.
  The match header is built twice today; the `no_highlights` CSS exists twice.
- [ ] Composables `useVbl*` on top of the server routes, with `pending`/`error` handled.
- [ ] Shared `ErrorState` and `LoadingState` components; no more `data.value[0].x` without checks.
- [ ] Key player rows on `RelGUID` instead of shirt number.

### Consistency
- [ ] Pick the interface language (Dutch suggested); move strings to one place, or `@nuxtjs/i18n`.
- [ ] Per-page `<title>` via `useHead`.

## Done when

- No page or component calls `vblcb.wisseq.eu` directly (logos excepted).
- `nuxi dev`, `nuxi build` and `eslint` all run clean.
- Killing the network or getting `null` from VBL shows an error message, not a white screen.
- The app looks and behaves the same as after phase 1.
