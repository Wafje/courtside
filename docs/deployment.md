# Deployment

Courtside runs as one Vercel project on **courtside.nead.be**. The domains of the former club apps,
**kba.nead.be** and **scaldis.nead.be**, are attached to the same project. The app itself sends their
visitors on to courtside.nead.be, on the same page, with `?preset=kba` or `?preset=scaldis`
(`app/plugins/00.legacy-domains.client.ts`). That adds the club's HSE A to the favourites, once per
device (`app/plugins/club-preset.client.ts`, teams in `CLUB_PRESETS` in `app/utils/app.ts`).

Why redirect instead of serving the app on all three domains: favourites are stored per address,
so one address keeps everyone's favourites in one place. Vercel's own "redirect domain" option
can't add the `?preset=` parameter, so the app does the redirect.

## Setup (done 2026-12-20)

- **GitHub:** `Wafje/courtside` (public). The old KBA repository is kept as the git remote `kba-old`.
- **Vercel:** project `courtside` (team "sanderlesage's projects"), framework Nuxt, Node.js 24.x
  (Nuxt 4.7 needs ≥ 24.15). No environment variables. Production also answers on
  `courtside-brown.vercel.app` (`courtside.vercel.app` belongs to someone else).
- **Domains:** `courtside.nead.be`, `kba.nead.be` and `scaldis.nead.be` are normal domains on the
  `courtside` project (not "redirect"). kba and scaldis were removed from the old projects
  `kbavelgem-pwa` and `scaldis`, which can be archived or deleted.
- **DNS (Route53):** all three names are `CNAME cname.vercel-dns.com`, which works. Vercel now
  recommends a per-domain target instead; switching is optional:

  | Name | Recommended CNAME |
  |---|---|
  | courtside.nead.be | `b5afdb0e14e43d02.vercel-dns-017.com` |
  | kba.nead.be | `ec17aee346b11c37.vercel-dns-017.com` |
  | scaldis.nead.be | `ba1fc71258f0f6d9.vercel-dns-017.com` |

- **Deploys:** every push to `main` deploys to production once the Vercel GitHub app has access to
  the repository (GitHub → Settings → Applications → Vercel → Repository access), and the project is
  connected (`vercel git connect`, or Vercel → Settings → Git).

## Notes

- Installed apps (PWA) of the former club apps open kba.nead.be / scaldis.nead.be and are sent to
  courtside.nead.be. Users can install Courtside from there.
- The app has no server routes: every VBL call goes from the browser to VBL (VBL rate-limits per IP).
