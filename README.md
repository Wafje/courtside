# Courtside

Matches, results and standings of Flemish basketball, for any club, team or poule.
Search for your teams, star them, and the home page shows their next match and last result.

Unofficial: the data comes from Basketbal Vlaanderen's public API. This app is not
affiliated with Basketbal Vlaanderen.

## Development

Requires Node 24.15 or newer (`nvm use`) and Yarn 1.

```sh
yarn install
yarn dev          # http://localhost:3000
yarn build        # production build in .output/
yarn lint         # ESLint (lint:fix to fix)
yarn typecheck    # vue-tsc
```

## Structure

- `app/`: the Nuxt app (pages, components, composables). Client-only (`ssr: false`).
- `app/utils/vblApi.ts`: the only code that talks to the VBL API. The browser calls VBL directly,
  so each visitor uses their own IP against VBL's per-IP rate limits; results are cached per tab.
- `shared/utils/vbl-normalize.ts`: converts raw VBL responses to the app's models, dropping personal data.
- `shared/types/`: the data types both sides use.
- `i18n/locales/`: all interface texts (Dutch for now).
- `docs/`: the roadmap per phase and the VBL API reference ([docs/README.md](docs/README.md)).
