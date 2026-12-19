# Phase 1: Hotfix

**Goal:** make the current KBA app work again with minimal changes, before any restructuring.
**Status:** done (branch `phase-1-hotfix`).

## Tasks

- [x] **Match details page crashes.** `MatchByWedGuid` dropped the `doc` wrapper.
  Fixed in `pages/match/[matchguid]/index.vue`: read the object directly, still accept `doc`/`_default`,
  and fall back to empty player lists.
- [x] **Team page crashes.** `pages/team/[teamguid]/index.vue` calls `TeamDetailByGuid`, which now returns
  `null`, then reads `[0]` from it. The result (`team`) isn't used: remove the call.
- [x] **Ranking tab broken.** `components/Team/Ranking.vue` uses the same dead endpoint. Take the poule
  GUID from the team's matches (`pouleGUID`) or from `OrgDetailByGuid`, and load standings with
  `pouleByGuid`. Skip friendly poules (`... OEFEN`).
  Done via `OrgDetailByGuid` → the team's first poule (the league) → `pouleByGuid`. A poule switcher
  (league / cup) follows in phase 3. Some youth poules (seen: U08) keep no standings: they show zeros.
- [x] **Maps button broken.** `components/Team/Matches.vue` reads `MatchesByWedGuid` → `.doc`, now `_default`.
  Use `MatchByWedGuid` → `accommodatieDoc` instead, URL-encode the address (the `replaceAll` result
  is currently thrown away), and call `useDevice()` in setup, not inside the async function.
- [x] **Wrong list key.** `:key="matches.guid"` → `:key="match.guid"` in `components/Team/Matches.vue`.
- [x] **Invalid HTML.** A `NuxtLink` inside a `<button>` in `Matches.vue`: make the link the element.
- [x] **Head config.** `charset: 'utf-16'` → `utf-8`; favicon paths `/public/...` → `/...` in `nuxt.config.ts`.

## Done when

- Home → team → match works by clicking for played matches. Unplayed matches have no link yet
  (phase 3); their page works by direct URL.
- The Ranking tab shows the league standings.
- The maps button opens the right venue.
- Tested on a production build (`nuxi build` + `node .output/server/index.mjs`):
  `nuxi dev` hangs on Node 24 with Nuxt 3.8 until phase 2a.

## Notes

- Local runs log `Unexpected token '<'` from `/_vercel/insights/script.js`. That file only exists on Vercel, so ignore it.
- Shirt numbers aren't unique in a squad (two #9s seen), so `components/Match/Players.vue` keys rows on a non-unique value.
  Fix in phase 2b (key on `RelGUID`).
