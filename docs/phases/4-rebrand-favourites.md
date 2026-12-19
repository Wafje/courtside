# Phase 4: Rebrand, favourites and search

**Goal:** a general VBL app. A new user searches for their teams, marks them as favourites and
lands on a personal dashboard.
**Depends on:** phase 3.

## Tasks

### Rebrand
- [ ] Choose a neutral name and logo. Don't use the VBL / Basketbal Vlaanderen name or logo as the brand,
  so the app doesn't look official.
- [ ] Footer: "Unofficial app – data from Basketbal Vlaanderen".
- [ ] Update `nuxt.config.ts` (title, PWA manifest, theme colour), icons in `public/`, `README.md`.
- [ ] New domain, if wanted; redirect the old KBA URL to KBA's club page (`/club/BVBL1441`).

### Search
- [ ] Search box (header or home) on `/api/vbl/search` → `WqSearch` with `Team` and `Poule`.
- [ ] Club results derived from team results (club ID = team GUID prefix), so typing a town shows the club.
- [ ] Debounce, minimum 3 characters, recent searches.

### Favourites
- [ ] `useFavourites()` on `useLocalStorage` (`@vueuse`, already a dependency): favourite teams, clubs, poules.
- [ ] Star toggle on club, team and poule pages.
- [ ] **Home dashboard:** per favourite team, the next match and the last result; "today" section on match days.
- [ ] Empty state for first-time users: search + suggestion to add favourites.
- [ ] Export/import favourites as a link (device switch without accounts).

## Done when

- A first-time user can find any team by search, star it and see it on the home page after a reload.
- No KBA-specific text, colour or ID is left outside data.

## Open questions

- App name and domain.
- Default home page for users without favourites: search only, or a "today in Flanders" list?
