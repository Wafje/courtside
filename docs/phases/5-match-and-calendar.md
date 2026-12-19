# Phase 5: Match page and calendar

**Goal:** get more out of data we already receive.
**Depends on:** phase 2b (can run alongside phases 3 and 4).

## Tasks

### Match page
All from `DwfVgngByWedGuid` events, see the event table in [../vbl-api.md](../vbl-api.md#put-dwfvgngbywedguid-match-events).
- [ ] **Quarter scores:** split score events on period markers (`GebType` 40).
- [ ] **Score flow chart:** the running score is in each score event's text (`3 (2-7)`).
- [ ] Team totals: points, 3-pointers, free throws (1-point events), fouls, timeouts (`GebType` 20).
- [ ] Mark starters (`Rol1e5`) and captain (`RolAanv`); show coaches (`Functie` `C`/`A`) separately.
- [ ] Venue with address and maps link; referees (`wedOff`).
- [ ] **Live mode:** for a match in progress (`liveStand`, or today and not `gespeeld`), refresh events every ~30 s.
- [ ] Optional: minutes played from substitution events (`GebType` 50). Check accuracy first.

### Calendar
- [ ] `/api/calendar/team/[teamId].ics`: all matches of a team as an iCal feed (with venue address).
- [ ] "Add to calendar" / "Subscribe" button on the team page.
- [ ] Optional: one feed for all favourites (favourites encoded in the URL).

## Done when

- A played match shows quarter scores and a score flow that end at the official result.
- Subscribing to a team calendar in Google/Apple Calendar shows the matches and updates on reschedules.
