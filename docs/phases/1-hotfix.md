# Phase 1: Hotfix

**Goal:** make the current KBA app work again with minimal changes, before any restructuring.
**Status:** in progress.

## Tasks

- [x] **Match details page crashes.** `MatchByWedGuid` dropped the `doc` wrapper.
  Fixed in `pages/match/[matchguid]/index.vue`: read the object directly, still accept `doc`/`_default`,
  and fall back to empty player lists.
- [ ] **Team page crashes.** `pages/team/[teamguid]/index.vue` calls `TeamDetailByGuid`, which now returns
  `null`, then reads `[0]` from it. The result (`team`) isn't used: remove the call.
- [ ] **Ranking tab broken.** `components/Team/Ranking.vue` uses the same dead endpoint. Take the poule
  GUID from the team's matches (`pouleGUID`) or from `OrgDetailByGuid`, and load standings with
  `pouleByGuid`. Skip friendly poules (`... OEFEN`).
- [ ] **Maps button broken.** `components/Team/Matches.vue` reads `MatchesByWedGuid` → `.doc`, now `_default`.
  Use `MatchByWedGuid` → `accommodatieDoc` instead, URL-encode the address (the `replaceAll` result
  is currently thrown away), and call `useDevice()` in setup, not inside the async function.
- [ ] **Wrong list key.** `:key="matches.guid"` → `:key="match.guid"` in `components/Team/Matches.vue`.
- [ ] **Invalid HTML.** A `NuxtLink` inside a `<button>` in `Matches.vue`: make the link the element.
- [ ] **Head config.** `charset: 'utf-16'` → `utf-8`; favicon paths `/public/...` → `/...` in `nuxt.config.ts`.

## Done when

- Home → team → match works by clicking, for a played and an unplayed match.
- The Ranking tab shows the league standings.
- The maps button opens the right venue.
- Tested on a production build (`nuxi build` + `node .output/server/index.mjs`):
  `nuxi dev` hangs on Node 24 with Nuxt 3.8 until phase 2.

## Notes

- Local runs log `Unexpected token '<'` from `/_vercel/insights/script.js`. That file only exists on Vercel, so ignore it.
- Shirt numbers aren't unique in a squad (two #9s seen), so `components/Match/Players.vue` keys rows on a non-unique value.
  Fix in phase 2 (key on `RelGUID`).
