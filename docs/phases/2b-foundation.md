# Phase 2b: Foundation

**Goal:** a codebase where an API change is a one-file fix and every page has loading and error
states. No new features.
**Depends on:** [phase 2a](2a-upgrade.md) (Nuxt 4 and current dependencies). **Branch:** `phase-2b-foundation`.
**Status:** done, except the interface language (decision pending, see below).

## Tasks

### API layer
- [x] Server routes under `server/api/vbl/` (they run on Vercel even with `ssr: false`):
  `clubs/[id]`, `teams/[id]`, `teams/[id]/matches`, `poules/[id]`, `matches/[id]`, `matches/[id]/boxscore`,
  `search?q=`. `teams/[id]` was added: `TeamDetailByGuid` is dead, so it looks the team up in its club.
  Invalid ids give 400, unknown ones 404, VBL failures 502.
- [x] Each route turns the raw wisseq response into a typed model and **strips personal data**
  (`AccountInfo`, `GebDat`), see [../vbl-api.md](../vbl-api.md#privacy).
  The normalizers (`server/utils/vbl-normalize.ts`) copy only the fields the app uses.
- [x] Cache with `defineCachedEventHandler` (stale-while-revalidate): club and team 1 h, poule 10 min,
  team matches 5 min, match and box score 1 min, search 1 h. Simpler than "played matches for days";
  revisit with live mode in phase 5.
- [x] One place for the token (today `"na"`): `vblToken()` in `server/utils/vbl.ts`.
- [x] Shared types in `shared/types/vbl.ts`: `Club`, `Team`, `Poule`, `Standing`, `MatchSummary`, `Match`,
  `BoxScore`, `SearchResult`. (`MatchEvent` waits for phase 5, which is the first to need events.)
  Dates stay Belgian local time as strings (`2026-12-13`, `15:00`) plus a timestamp for sorting;
  scores are numbers or `null`.

### Components and utils
- [x] Parsing moved to the server (`parseScore`, dates, `clubIdFromGuid`). The app keeps `app/utils/vbl.ts`
  (`logoUrl`, `formatScore`, `encodeGuid`) and `app/utils/date.ts` (`formatMatchDate`).
- [x] Components: `MatchCard`, `MatchHeader`, `MatchBoxScore`, `TeamLogo`, `StandingsTable`
  (`TeamLink` comes with phase 3, where names become links). `no-highlights` CSS now lives once in `main.css`.
- [x] Composables in `app/composables/useVbl.ts` (`useClub`, `useTeam`, `useTeamMatches`, `usePoule`,
  `useMatch`, `useBoxScore`) and `useVenueMaps`.
- [x] Shared `ErrorState` with a retry button on every page and tab. Instead of a `LoadingState` component,
  a loading bar (`NuxtLoadingIndicator`) shows during navigation; per-section loading states come with the redesign.
- [x] Key player rows on `RelGUID` instead of shirt number.

### Consistency
- [ ] **Pick the interface language** (Dutch suggested); move strings to one place, or `@nuxtjs/i18n`.
  *Open:* proposal is to decide this with the rebrand (phase 4) and the redesign, since most texts change then.
- [x] Per-page `<title>` via `useHead` ("HSE A · Koninklijke Basket Avelgem"); the app name comes from the layout.

### Found along the way
- [x] House number additions were glued on: "Menenstraat 122" + "2" became "1222". Now "122/2"
  (letters stay attached: "122A").

## Done when

- [x] No page or component calls `vblcb.wisseq.eu` directly (logos excepted).
- [x] `nuxi build`, `eslint` and `nuxi typecheck` still run clean.
- [x] Killing the network or getting `null` from VBL shows an error message, not a white screen
  (tested by blocking `/api/vbl` in the browser; "Try again" recovers on every page).
- [x] The app behaves the same as after phase 1 (click-through test: home → team → maps → ranking → match).
