# Phase 6: VBL login and sync

**Goal:** let users log in with their VBL account to unlock data that needs it, and optionally
sync favourites and get notifications.
**Depends on:** phase 2b. **Blocked on:** an app registration from Basketbal Vlaanderen.

## How login works (researched 2026-12-19)

- VBL accounts live in Azure AD B2C, tenant `basketbalvlaanderenvzw`, policy
  `B2C_1A_SIGNUPORSIGNIN_SPLITEMAILVERIFICATIONANDSIGNUP`.
- B2C only redirects back to callback URLs registered for a client ID, and VBL owns the registrations.
- **basketballstatsvlaanderen.be** does it like this:
  - its own client ID, with callback `https://basketballstatsvlaanderen.be/callbacksso`;
  - authorization-code flow on its **server** (`msal-node`, with `offline_access` for refresh tokens);
  - the browser never calls wisseq; all data goes through their server;
  - their privacy policy lists Basketbal Vlaanderen and Microsoft Azure as processors for login: a formal arrangement.
- Other apps' client IDs cannot be reused, and asking users for their VBL password to log in on
  their behalf is not an option (security and terms of use).

## Step 1: ask VBL (start now, it takes time)

Ask Basketbal Vlaanderen / Wisseq for:
- [ ] an app registration in their B2C tenant, with our callback URL;
- [ ] confirmation that the wisseq API accepts tokens from that registration, and which endpoints
  and data it unlocks;
- [ ] the terms that come with it (attribution, privacy, data use).

Meanwhile, to find out what login unlocks: log in on `vblstats.wisseq.eu`, open the browser's network tab
and check what `TeamDetailByGuid` (roster `spelersLijst`?) and `StatCbGet` return.
Also check `pouleByGuid` for a youth poule: anonymously it returns all zeros, and the standings
are probably visible only to logged-in members of the clubs in that poule.

**Alternative:** basketballstatsvlaanderen.be offers a Club-API with a per-club API key (`/api-docs`).
Possible for KBA-specific features, less so for a general app.

## Step 2: implement (once registered)

The app calls VBL from the browser (per-IP rate limits, see [../vbl-api.md](../vbl-api.md#in-this-app)),
so login belongs in the browser too, as on VBL's own competition site (`vblweb.wisseq.eu`
loads `msal-browser`, and the API allows an `ssoBearer` request header):
- [ ] Ask VBL for a **single-page application** registration (auth code + PKCE, no client secret)
  with our domain as redirect URI, and which header VBL expects the token in (`ssoBearer`?
  `Authorization`/`AuthHeader` as now with `na`?).
- [ ] `@azure/msal-browser` with the B2C policy; sign in by redirect; tokens in MSAL's cache
  (session storage), never in our own storage.
- [ ] `vblToken()` in `app/utils/vblApi.ts` returns the user's token instead of `"na"`.
- [ ] Clear the in-memory VBL cache on sign-in and sign-out (logged-in answers differ).
- [ ] UI: login button, logged-in state, features that need login shown as locked when logged out.
- [ ] Secrets in Vercel environment variables, never in the repo.

## Step 3: sync and notifications (optional)

Only if there's demand; the app works fine with on-device favourites.
- [ ] Supabase (as in the `tpalletje` project): table of favourites per user, keyed on the VBL account ID.
- [ ] Push notifications (web push) for final results and schedule changes of favourites:
  a scheduled function polls `TeamMatchesByGuid` for favourite teams and diffs.
- [ ] Never store personal data from the VBL API in Supabase, see [../vbl-api.md](../vbl-api.md#privacy).

## Done when

- A user logs in with their VBL account, stays logged in across visits and sees the extra data.
- Logging out removes the session; no token ever reaches client-side code.
