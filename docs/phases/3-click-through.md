# Phase 3: Click-through pages

**Goal:** every team, club and poule is a link, and every page works for any club, from that
entity's point of view. Nothing assumes KBA anymore.
**Depends on:** phase 2b.

## Routes

| Route | Content | Data |
|---|---|---|
| `/club/[clubId]` | Logo, name, address, venues, teams grouped by category | `OrgDetailByGuid` |
| `/team/[teamId]` | Tabs: matches, standings (one per poule), later roster | `TeamMatchesByGuid`, `pouleByGuid` |
| `/poule/[pouleId]` | Standings + all matches of the poule | `pouleByGuid` + `TeamMatchesByGuid` per team (combined on the server, cached) |
| `/match/[matchId]` | Header, box score, venue, referees | `MatchByWedGuid`, `DwfDeelByWedGuid`, `DwfVgngByWedGuid` |

Team GUIDs contain two spaces: encode them in URLs, and make sure links round-trip.

## Tasks

- [ ] Add `/club/[clubId]` and `/poule/[pouleId]`.
- [ ] Team names and logos everywhere use `TeamLink` → `/team/...`; club logos link to `/club/...`;
  poule names link to `/poule/...`.
- [ ] **Team point of view** on the team page:
  - [ ] W/L badge, home/away indicator, opponent emphasised;
  - [ ] last-5 form and win streak (`wedWinStreak`);
  - [ ] the team highlighted in the standings;
  - [ ] a poule switcher (league / cup), friendlies hidden or grouped;
  - [ ] scroll to, or highlight, the next match.
- [ ] Club accent colour from `shirtKleur` (fallback to a neutral theme) instead of the hard-coded `#EBCD35`.
- [ ] Header shows a back link and the current club/team, not the fixed "Koninklijke Basket Avelgem".
- [ ] Every match row links to its match page, including unplayed matches (venue, referees, squads).
- [ ] Breadcrumbs: club → team → match.

## Done when

- Starting from KBA you can click to an opponent, its club, its other teams and their poules,
  and every page shows correct data for that entity.
- Direct links to any route work (sharing a URL opens the same page).
