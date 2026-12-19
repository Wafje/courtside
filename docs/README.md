# Roadmap: from KBA app to a general VBL app

This folder holds the plan for turning the *Koninklijke Basket Avelgem* app into a general,
unofficial app for Basketbal Vlaanderen (VBL) competitions.

- [vbl-api.md](vbl-api.md): what we know about the VBL (wisseq) API, verified against the live API.
- [phases/](phases/): one file per phase, with scope, tasks and the definition of done.
  Each phase gets its own git branch (`phase-<n>-<name>`).

## Where we are (2026-12-19)

The app is a client-only Nuxt SPA (`ssr: false`) on Vercel (Nuxt 4.7 since phase 2a). It calls the VBL API straight from
the browser and is hard-wired to one club (`BVBL1441`). There is no backend and no Supabase yet.

| Page | State |
|---|---|
| Home (club teams) | Works |
| Team (matches + ranking) | **Broken**: `TeamDetailByGuid` now returns `null` |
| Match details | Fixed in phase 1; can only be reached by direct URL until the team page works |

## Goals

1. **Reliable:** an API change breaks one file, not the whole app, and the user sees an error instead of a white screen.
2. **Click-through:** every team, club and poule is a link, and every page works from that entity's point of view, not KBA's.
3. **General:** the app is not tied to one club. Users search for teams and keep favourites.
4. **Richer:** more value from data we already receive (quarter scores, score flow, calendar).
5. **Logged in (when VBL allows it):** unlock data that needs a VBL account.

## Phases

| # | Phase | Status | Depends on |
|---|---|---|---|
| 1 | [Hotfix](phases/1-hotfix.md) | Done (`phase-1-hotfix`) | – |
| 2a | [Upgrade: Nuxt 4, Node, dependencies](phases/2a-upgrade.md) | Done (`phase-2a-upgrade`) | 1 |
| 2b | [Foundation: API layer, types, components](phases/2b-foundation.md) | Done (`phase-2b-foundation`) | 2a |
| 3 | [Click-through pages](phases/3-click-through.md) | Done (`phase-3-click-through`) | 2b |
| 4 | [Rebrand, favourites and search](phases/4-rebrand-favourites.md) | Done (`phase-4-rebrand-favourites`), domain open | 3 |
| 5 | [Match page and calendar](phases/5-match-and-calendar.md) | Done (optional tasks open) | 2b |
| 6 | [VBL login and sync](phases/6-login-and-sync.md) | Blocked on VBL | 2b |

A visual redesign is planned after this work, so phases 1–2 don't aim for pixel-perfect styling.

Phase 2a (upgrade) comes before 2b so the new code is written once, in the Nuxt 4 structure.
Phase 5 only needs the API layer from phase 2b, so it can run alongside phases 3 and 4.
Phase 6 waits on an app registration from Basketbal Vlaanderen; ask for it early because it
takes calendar time, not development time.

Deployment (GitHub, Vercel, domains): [deployment.md](deployment.md).

## Ground rules for all phases

- **All VBL calls go through one module,** `app/utils/vblApi.ts`, called from the browser (VBL rate-limits
  per IP). Pages and components never build wisseq URLs.
- **Never show or store personal data** the API leaks: email addresses (`AccountInfo`), birth dates,
  data from `RelByRelGuid`. See [vbl-api.md](vbl-api.md#privacy).
- **Unofficial branding.** No VBL logo or name as the brand; a footer says the data comes from Basketbal Vlaanderen.
- **Interface language:** Dutch. Every text goes in `i18n/locales/nl.json`, never in a component.
