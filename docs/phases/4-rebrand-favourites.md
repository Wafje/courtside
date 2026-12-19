# Phase 4: Rebrand, favourites and search

**Goal:** a general VBL app. A new user searches for their teams, marks them as favourites and
lands on a personal dashboard.
**Depends on:** phase 3.
**Status:** done, except the domain (see below).

## Decisions

- **Name:** Courtside. Not the VBL / Basketbal Vlaanderen name or logo, so the app doesn't look official.
- **Interface language:** Dutch, through `@nuxtjs/i18n` with one locale. All texts are in
  `i18n/locales/nl.json`, so English can be added later without touching the components.
  Dates are formatted for `nl-BE` in `app/utils/date.ts`.
- **Home page without favourites:** search, a short how-to and "Recent bekeken". The how-to
  disappears once there is something in "Recent bekeken".
- **Existing KBA users:** nothing special; they start with an empty home page like everyone else.

## Tasks

### Rebrand
- [x] Name and logo: an orange basketball on the header colour (`public/logo.svg`; PNG sizes are
  rendered from it). The KBA icons and unused images are removed.
- [x] Footer: "Onofficiële app · gegevens van Basketbal Vlaanderen".
- [x] `nuxt.config.ts` (PWA manifest name, language, theme colour), `APP_NAME`/`APP_COLOUR`
  in `app/utils/app.ts`, `README.md`.
- [ ] New domain, if wanted; redirect the old KBA URL to KBA's club page (`/club/BVBL1441`).
  Waits for a domain.

### Search
- [x] Search box on the home page and on `/search` (search icon in the header), using `/api/vbl/search`
  → `WqSearch` with `Team` and `Poule`.
- [x] Club results derived from team results on the server (club ID = team GUID prefix, club name =
  what the team names have in common), so typing a town shows the club. `WqSearch` has no club search.
- [x] Debounce (300 ms), minimum 3 characters, at most 20 results per group.
- Recent searches: replaced by "Recent bekeken" (pages actually opened), which is more useful.

### Favourites
- [x] `useFavourites()` / `useRecent()` in `app/composables/useBookmarks.ts`, on `useLocalStorage`.
  Favourite clubs, teams and poules; the last 8 viewed pages.
- [x] Star toggle on club, team and poule pages and in search results.
- [x] **Home dashboard:** "Vandaag" (favourite teams' matches today), then per favourite team the
  last result and the next match, then favourite clubs and poules, then "Recent bekeken".
- [x] Empty state for first-time users: search + how-to.
- [x] Share favourites as a link (`/favourites?import=t~<id>!c~<id>`): types and IDs only; names are
  looked up on import, and the user confirms before anything is added.

## Done when

- A first-time user can find any team by search, star it and see it on the home page after a reload. ✔
- No KBA-specific text, colour or ID is left outside data. ✔

## Notes

- Favourites live on one device. Phase 6 can sync them to an account.
- The home page fetches the matches of every favourite team (cached on the server for 5 minutes).
