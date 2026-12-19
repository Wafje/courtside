# Phase 3: Click-through pages

**Goal:** every team, club and poule is a link, and every page works for any club, from that
entity's point of view. Nothing assumes KBA anymore.
**Depends on:** phase 2b.
**Status:** done.

## Routes

| Route | Content | Data |
|---|---|---|
| `/club/[clubId]` | Logo, name, address, venues, teams grouped by category | `OrgDetailByGuid` |
| `/team/[teamId]` | Tabs: matches, standings (one per poule), later roster | `TeamMatchesByGuid`, `pouleByGuid` |
| `/poule/[pouleId]` | Standings + all matches of the poule | `pouleByGuid` + `TeamMatchesByGuid` per team (combined on the server, cached) |
| `/match/[matchId]` | Header, box score, venue, referees | `MatchByWedGuid`, `DwfDeelByWedGuid`, `DwfVgngByWedGuid` |

Team GUIDs contain two spaces: encode them in URLs, and make sure links round-trip.

## Tasks

- [x] Add `/club/[clubId]` and `/poule/[pouleId]`.
- [x] Team names and logos everywhere use `TeamLink` → `/team/...`; club logos link to `/club/...`;
  poule names link to `/poule/...`.
- [x] **Team point of view** on the team page:
  - [x] W/L badge, home/away indicator, opponent emphasised;
  - [x] last-5 form and win streak (computed from the results: VBL's `wedWinStreak` field has no documented meaning);
  - [x] the team highlighted in the standings;
  - [x] a poule switcher (league / cup), friendlies hidden or grouped;
  - [x] **Auto-scroll on the Matches tab:** when the tab opens (on page load and when switching back to it),
    scroll so the **most recent played match is at the top**, with upcoming matches below it.
    - Account for the fixed 64 px header, otherwise the match lands underneath it. An earlier version
      (removed in `b7ddc61`) used `scrollIntoView({ block: 'start' })` without this.
    - Scroll instantly on page load (no smooth animation); no scroll when the team has no played match yet.
    - Coming back from a match page with the browser's back button restores the previous scroll position instead.
- [x] Club accent colour from `shirtKleur` (fallback to a neutral theme) instead of the hard-coded `#EBCD35`.
- [x] Header shows a back link and the current club/team, not the fixed "Koninklijke Basket Avelgem".
- [x] Every match row links to its match page, including unplayed matches (venue, referees, squads).
- [x] Breadcrumbs: club → team → match.

## How it was built

- **Pages:** `app/pages/{club,team,poule,match}/[id]/index.vue`. The home page reuses the club
  page's `ClubOverview` for KBA until phase 4.
- **Point of view:** `MatchHeader`/`MatchCard`/`MatchList` take a `perspective` team id. Links to a match
  from a team page carry `?from=<teamId>`, so the match page shows the same point of view and
  the breadcrumbs Club › Team › Match; without it they are Poule › Match.
- **Competitions:** `competitionOf()` in `app/utils/vbl.ts`: the team's first poule is the league,
  its other poules are cup rounds, anything else is a friendly. The Matches tab has filter chips for
  the competitions present, and cup matches and friendlies carry a label.
- **Auto-scroll:** `MatchList` with `auto-scroll` scrolls in `onMounted`, below the `<header>`'s height.
  The team page sets `scrollToTop` in its page meta so Nuxt doesn't scroll back to the top afterwards,
  except on back/forward, where it restores the saved position. `plugins/navigation.client.ts`
  tracks whether the navigation came from back/forward.
- **Colours:** `accentStyle()` picks dark or light text from the colour's luminance; teams without
  a colour use the club's, clubs without one a neutral grey.
- **Server cache:** every route uses `vblCache()` (`server/utils/vbl.ts`). Bump its `CACHE_VERSION`
  when a normalizer's output changes shape.

## Left for later

- Team roster: needs login (phase 6).
- Youth standings: VBL lists the teams with all zeros for anonymous users (they seem to need a login
  linked to one of the clubs). The app says so instead of showing the zeros (`standingsHidden()`).
- The poule's Matches tab combines every team's schedule on the server (about 0.3 s uncached).

## Done when

- Starting from KBA you can click to an opponent, its club, its other teams and their poules,
  and every page shows correct data for that entity.
- Direct links to any route work (sharing a URL opens the same page).
