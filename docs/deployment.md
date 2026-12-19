# Deployment

Courtside runs as one Vercel project on **courtside.nead.be**. The domains of the former club apps,
**kba.nead.be** and **scaldis.nead.be**, are attached to the same project. The app itself sends their
visitors on to courtside.nead.be, on the same page, with `?preset=kba` or `?preset=scaldis`
(`app/plugins/00.legacy-domains.client.ts`). That adds the club's HSE A to the favourites, once per
device (`app/plugins/club-preset.client.ts`, teams in `CLUB_PRESETS` in `app/utils/app.ts`).

Why redirect instead of serving the app on all three domains: favourites are stored per address,
so one address keeps everyone's favourites in one place. Vercel's own "redirect domain" option
can't add the `?preset=` parameter, so the app does the redirect.

## One-time setup

1. **GitHub:** create an empty repository `courtside` (no README or licence), then push:
   ```sh
   git remote rename origin kba-old            # keep the old repository as a second remote
   git remote add origin git@github.com:<user>/courtside.git
   git push -u origin main
   ```
2. **Vercel:** Add New → Project → import `courtside`. Framework preset: Nuxt (detected).
   Settings → General → Node.js version: **24.x** (Nuxt 4.7 needs ≥ 24.15).
   No environment variables are needed.
3. **Domains** (Vercel project → Settings → Domains):
   - First remove `kba.nead.be` from the old KBA project and `scaldis.nead.be` from the old Scaldis
     project (a domain can only belong to one project).
   - Add `courtside.nead.be`, `kba.nead.be` and `scaldis.nead.be` to the new project, each as a normal
     domain (not "redirect to another domain"), all on the Production environment.
4. **DNS** for `nead.be`:
   - If the domain's nameservers are Vercel's, Vercel creates the records itself.
   - Otherwise, at the DNS provider: a `CNAME` record for `courtside`, `kba` and `scaldis`, each to
     `cname.vercel-dns.com` (Vercel shows the exact value per domain). kba and scaldis probably
     already have this record from the old projects; then nothing changes.
5. **Check:** open https://kba.nead.be → you land on https://courtside.nead.be with KBA HSE A as a
   favourite; same for scaldis. Then archive or delete the old Vercel projects.

## Notes

- Installed apps (PWA) of the former club apps open kba.nead.be / scaldis.nead.be and are sent to
  courtside.nead.be. Users can install Courtside from there.
- The app has no server routes: every VBL call goes from the browser to VBL (VBL rate-limits per IP).
