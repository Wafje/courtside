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

- [ ] Server routes: `/auth/signin` (redirect to B2C), `/auth/callback` (exchange code with the client secret),
  `/auth/signout`. Consider `nuxt-auth-utils` (check that its Azure B2C provider supports custom policies).
- [ ] Encrypted session cookie; refresh tokens kept server-side.
- [ ] The phase 2b API layer sends the user's token instead of `"na"` (`Authorization` header and `AuthHeader` body field).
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
