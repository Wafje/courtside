# Phase 5: Match page and calendar

**Goal:** get more out of data we already receive.
**Depends on:** phase 2b (can run alongside phases 3 and 4).
**Status:** done, except the optional tasks.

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
- [ ] Optional: minutes played from substitution events (`GebType` 50). Not started: check accuracy first.

### Calendar
- [x] `/api/calendar/team/<teamId>.ics`: all matches of a team as an iCalendar feed, with the venue
  address (from the home club's venue list, matched on `accGUID`), the result once played, the poule
  and a link to the match page. Cached for 1 hour; asks calendar apps to refresh every 6 hours.
- [x] "Agenda" on the team page: subscribe (`webcal://`), Google Agenda, or download the `.ics`.
- [ ] Optional: one feed for all favourites (favourites encoded in the URL).

## Done when

- A played match shows quarter scores and a score flow that end at the official result. ✔
  Checked on three matches: periods, flow, shot totals and player points all add up to the result.
- Subscribing to a team calendar in Google/Apple Calendar shows the matches and updates on
  reschedules. The feed is valid iCalendar (CRLF, folded lines, escaped text); subscribing needs
  the deployed URL, since calendar services can't reach localhost.

## Notes

- Live mode was tested by simulating a live match; check it once during a real match.
- The chart uses the first two slots of the dataviz reference palette (blue home, orange away),
  validated as a pair; team colours are often too close to each other to use.
