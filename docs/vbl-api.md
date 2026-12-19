# VBL API reference

Everything here was checked against the live API on 2026-12-19. The API is undocumented and
changes without notice; when something breaks, check the response shape first.

Base URL: `https://vblcb.wisseq.eu/VBLCB_WebService/data`
CORS: `Access-Control-Allow-Origin: *` for GET and PUT; allowed request headers `Content-Type`, `Accept`,
`authorization` and `ssoBearer`. Browser calls work from any site.
Rate limits: strict, **per IP address** (no rate-limit headers in the responses).

## In this app

The browser calls VBL directly, so every visitor uses their own IP address against the per-IP rate
limits (a server in between would send everyone's traffic from one IP). All calls are in
`app/utils/vblApi.ts` (`vbl.club()`, `vbl.team()`, ...), which converts responses with
`shared/utils/vbl-normalize.ts` to the models in `shared/types/vbl.ts` and caches the converted
results in memory per tab (20 s for matches and score sheets, up to 1 hour for clubs and search).
To spare the limits:
- a team comes from its club's `OrgDetailByGuid` (shared with the club page);
- a poule's matches (one `TeamMatchesByGuid` per team) only load when the Matches tab is opened.

Until the `direct-vbl-calls` branch (December 2026) the calls went through server routes
(`/api/vbl/...`); that was dropped because of the per-IP limits.

The sections below describe the raw VBL API.

## Identifiers

| Kind | Example | Notes |
|---|---|---|
| Club (organisation) | `BVBL1441` | |
| Team | `BVBL1441HSE  1` | **Contains two spaces.** Starts with the club ID, so club = `/BVBL\d+/` match. Always URL-encode. |
| Poule | `BVBL26279150WVHSE31A` | A team usually plays in several poules (league + cup). |
| Match | `BVBL26279150WVHSE31AJE` | |

## Working endpoints (no login)

### `GET OrgDetailByGuid?issguid={clubGuid}`
Array with one club: `naam`, `plaats`, `adres`, `accomms`, `shirtKleur`, `teams[]`.
Each team has `guid`, `naam`, `categorie`, `shirtKleur` and `poules[]` (`guid`, `naam`).
Works for any club.

### `GET TeamMatchesByGuid?teamguid={teamGuid}`
Array of matches, **not sorted** (sort on `jsDTCode`). Fields: `guid`, `tTGUID`/`tTNaam` (home),
`tUGUID`/`tUNaam` (away), `datumString` (`DD-MM-YYYY`), `beginTijd` (`HH.mm`), `jsDTCode` (epoch ms),
`gespeeld` (`G` played / `N` not), `uitslag` (`" 58- 70"`, empty if not played), `accGUID`, `accNaam`
(the venue; `accGUID` matches a `guid` in the home club's `accomms` from `OrgDetailByGuid`, which has the address),
`pouleGUID`, `pouleNaam`, `wedOff[]` (referees). Friendlies show up as poules named `... OEFEN`.

### `GET pouleByGuid?pouleguid={pouleGuid}`
Array with one poule: `guid`, `naam`, `relatedPoules`, `teams[]` = **the standings**:
`rangNr` (padded, trim it), `naam`, `guid`, `wedAant`, `wedWinst`, `wedGelijk`, `wedVerloren`,
`wedPunt`, `ptVoor`, `ptTegen`, `wedWinStreak`. Replaces the dead `TeamDetailByGuid` for rankings.
For youth poules the anonymous response lists every team with all zeros, even mid-season: VBL
seems to show those standings only to logged-in members of the clubs involved.

### `GET MatchByWedGuid?issguid={matchGuid}`
Array with **the match object directly** (changed in 2026: it used to be wrapped in `doc`).
Fields: `teamThuisGUID`/`teamThuisNaam`/`teamThuisKleur`, `teamUitGUID`/`teamUitNaam`/`teamUitKleur`,
`datumString`, `beginTijd`, `scheduledAt` (ISO), `uitslag`, `gespeeld`, `liveStand`, `pouleGUID`,
`pouleNaam`, `wedOff[]`, `accommodatieDoc` (`naam`, `adres.{straat,huisNr,huisNrToev,postcode,plaats}`),
`dwfI4Match` (periods, period length, …), `liveStream`, `liveStats`.

### `GET MatchesByWedGuid?issguid={matchGuid}`
Same match, now wrapped in `_default` (was `doc`). Prefer `MatchByWedGuid`.

### `PUT DwfDeelByWedGuid`: match participants
Body: `{ "AuthHeader": "na", "WQVer": "ddc1.0", "WedGUID": "{matchGuid}", "CRUD": "R" }`
Returns `TtDeel` (home) and `TuDeel` (away). Per person: `RelGUID`, `Naam`, `RugNr`, `Functie`
(`S` player, `C` coach, `A` assistant, `D` delegate), `Rol1e5` (`Y` for the five starters; also `Y`
on coaches, so only read it for players), `RolAanv` (`Y` for the captain). Staff names can be empty.
⚠️ Also returns `AccountInfo` (an email address) and `GebDat` (birth date). Never use them.

### `PUT DwfVgngByWedGuid`: match events
Same body as above, **plus header `Authorization: na`** (without it the response is `null`).
Returns `GebNis[]`. Per event: `GebType`, `Periode`, `Minuut`, `TofU` (`T` home, `U` away, `X` none),
`RelGUID`, `RugNr`, `Text`.

| `GebType` | Meaning | `Text` examples |
|---|---|---|
| 10 | Score | `2 (0-2)`, `3 (2-7)`, `1 (2-8)`: points, then the running score (home-away) |
| 20 | Timeout | `TO` |
| 30 | Foul | `P`, `P1`, `P2`, `(B1)` (bench/coach) |
| 40 | Period marker | `Periode 1`, `Balbezit na rust` |
| 50 | Substitution | `in`, `uit` |
| 60 | Remark | `Uitslag:  58- 70`, ` 5de fout!` |

Summing type-10 points per team reproduces the official result. Events are chronological;
`Minuut` is 1-10 within the period (whole minutes only), `Periode` 99 holds after-match remarks.

`MatchByWedGuid`'s live fields (`liveStand`, `liveStats`, `dwfStatus`) were empty for every match checked,
including on match day; the app decides "live" from the start time instead.

### Team calendar feed (iCalendar)
`https://vblcal.wisseq.eu/vblcalsync/calsync.aspx?guid={teamGuid}` (or `webcal://`), public, no login.
VBL's own site (`vblweb.wisseq.eu`, team page → "Exporteer wedstrijdprogramma") writes the team GUID
with its spaces as zeros: `BVBL1441HSE001` (`%20%20` and `++` work too). Google: 
`https://www.google.com/calendar/render?cid=webcal://...`. Served with `max-age=3600`; asks calendar
apps to refresh every 8 hours. Per match: start and end in Europe/Amsterdam time, venue name (no
address), teams, and a link to `vblweb.wisseq.eu/Home/MatchDetail?wedguid=`. No results. UIDs are
built from the start time and an index, not the match GUID.

### `PUT WqSearch`: search
Body: `{ "AuthHeader": "na", "WQVer": "ddc1.0", "CbBucket": "iss", "ZoekCode": "Avelgem", "ZoekMethode": "Team" }`
Header `Authorization: na`. `ZoekMethode` `Team` and `Poule` return results
(`Guid`, `Naam`, `Type`, `Cat`); `Club`, `Organisation`, `Speler` and others return `[]`.
Find a club through its teams (club ID = prefix of the team GUID).

### Logos
`https://vblcb.wisseq.eu/vbldata/organisatie/{clubGuid}_Small.jpg`
(VBL's own apps use `https://vbl.wisseq.eu/vbldataOrganisation/{clubGuid}_Small.jpg`).

## Broken or missing

| Endpoint | State |
|---|---|
| `TeamDetailByGuid?teamguid=` | Returns `null` for every team (maybe needs login now; it has a `spelersLijst` roster field). |
| A poule's full match list | No endpoint found (`PouleMatchesByGuid` → 404). Combine `TeamMatchesByGuid` for each team in the poule. |
| Club list or club search | No endpoint found (`OrgList` → 404). Use `WqSearch` with `Team`. |

## Login

- VBL accounts use Azure AD B2C: tenant `basketbalvlaanderenvzw`, policy
  `B2C_1A_SIGNUPORSIGNIN_SPLITEMAILVERIFICATIONANDSIGNUP`.
- VBL's own stats app sends the token as both the `Authorization` header and the `AuthHeader`
  body field, the places where we send `"na"` today. Logged-in endpoints seen there: `StatCbGet`, `RelByRelGuid`.
- basketballstatsvlaanderen.be has **its own app registration** with VBL (its own client ID and
  callback URL) and does the login on its server. Other apps' client IDs cannot be reused.
  See [phase 6](phases/6-login-and-sync.md).

## Privacy

The API returns personal data without login: emails (`AccountInfo` in `DwfDeelByWedGuid`), birth dates
(`GebDat`), and member details (`RelByRelGuid`). The app must never display, log, cache or store these
fields. Since the browser calls VBL directly, these fields do arrive in the visitor's browser (as on VBL's
own sites); the normalizers copy only the fields the app uses, so they never reach components, the
cache or storage.
