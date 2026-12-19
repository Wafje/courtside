# Phase 5: Match page and calendar

**Goal:** get more out of data we already receive.
**Depends on:** phase 2b (can run alongside phases 3 and 4).
**Status:** done, including the optional tasks (the favourites feed in a different form, see below).

## Tasks

### Match page
All from `DwfVgngByWedGuid` events, see the event table in [../vbl-api.md](../vbl-api.md#put-dwfvgngbywedguid-match-events).
- [x] **Quarter scores:** points per `Periode` of the score events (5 and up are overtimes).
- [x] **Score flow chart:** the running score from each score event's text (`3 (2-7)`), as step lines
  over playing time, with a crosshair tooltip and a table view (`Toon als tabel`).
- [x] Team totals: points, free throws, 2- and 3-pointers (made), fouls, timeouts (`GebType` 20).
- [x] Starters (`Rol1e5`) in bold, captain (`RolAanv`) marked `(K)`, free throws per player;
  coach and assistant (`Functie` `C`/`A`) below each team. Five fouls in red.
- [x] Venue with address and maps link; referees (`wedOff`). Done in phase 3.
- [x] **Live mode:** while a match is live the page refreshes match and score sheet every 30 s
  (paused in a background tab) and shows the score from the score sheet with a "Live" label.
  VBL's `liveStand`/`liveStats` stay empty, so "live" means: started less than 3 hours ago and no
  result yet (`isLive()` in `app/utils/vbl.ts`). The score sheet route is cached for 20 s.
- [x] Optional: minutes played from substitution events (`GebType` 50), as the `Min` column.
  - Scorers log substitutions per whole minute and in any order: a line change can be five `uit` in
    one minute and five `in` in the next, or the ins first. Counted literally, one match came to 178
    instead of 200 player-minutes. `minutesPlayed()` therefore pairs them: a player who goes out
    stays on the clock until the replacement comes in, and an out while six are on the clock ends
    at once. Each quarter starts with its lineup and closes at its end.
  - Checked on three matches: every team totals 200-205 player-minutes (5 x 40, plus rounding).
    Per player it is accurate to about a minute per stint, so the page calls it an approximation.
  - Safeguard: when a team's total is more than 5 % off, its players get no minutes and the
    column is hidden.

### Calendar
- [x] "Agenda" on the team page: subscribe (`webcal://`) or Google Agenda, using **Basketbal
  Vlaanderen's own feed** (`vblcal.wisseq.eu`, see [../vbl-api.md](../vbl-api.md)), so calendar
  traffic goes to VBL and not through this app.
  - First built as our own feed (`/api/calendar/team/<id>.ics`, with addresses and results); replaced
    by VBL's feed at the user's request. VBL's feed has the venue name only, no results, and links
    to VBL's own match page.
- [x] Optional, changed: one feed for all favourites would need our own server, so instead the
  favourites page lists a subscribe link to VBL's feed for each favourite team.

## Done when

- A played match shows quarter scores and a score flow that end at the official result. ✔
  Checked on three matches: periods, flow, shot totals and player points all add up to the result.
- Subscribing to a team calendar in Google/Apple Calendar shows the matches and updates on
  reschedules: VBL's feed, which the app links to, does this.

## Notes

- Live mode was tested by simulating a live match; check it once during a real match.
- The chart uses the first two slots of the dataviz reference palette (blue home, orange away),
  validated as a pair; team colours are often too close to each other to use.
