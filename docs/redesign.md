# Redesign ("A2 · Scorebord, zachter")

Chosen from the mockups on the design canvas (directions A–D and A2). A2 keeps the information density
of the scoreboard style (A) with the calm surfaces of B.

## Tokens

All colours are CSS variables in `app/assets/css/main.css`, mapped to Tailwind colour names
(`bg-card`, `text-muted`, `bg-soft`, …). Dark mode follows the device setting (`prefers-color-scheme`)
and only swaps the variables.

| Token | Light | Dark | Use |
|---|---|---|---|
| bg | `#F7F6F3` | `#121214` | page, header |
| card | `#FFFFFF` | `#1C1C1F` | cards, bottom navigation |
| ink / muted / faint | `#1C1C1E` / `#66625C` / `#8A857E` | `#ECECEC` / `#A1A1A6` / `#7C7C82` | text; faint = losing score |
| line / neutral | `#EFEDE9` / `#F1EFEB` | `#29292D` / `#26262A` | dividers; loss badge, hover |
| accent / accent-fill | `#C2410C` / `#EA580C` | `#FDBA74` / `#FB923C` | links, rank; tab underline, star |
| soft / soft-ink | `#FFEDD5` / `#9A3412` | `#3A2618` / `#FDBA74` | win badge, time column, highlighted rows |
| live | `#B91C1C` | `#F87171` | live label, fifth foul |
| series home / away | `#EA580C` / `#4F6BD8` | `#EA7A2E` / `#5B8DEF` | score-flow lines (pair checked for colour-blind contrast) |

Fonts are bundled (no Google Fonts request): Inter for text, Barlow Condensed for team names and numbers
(`font-display`).

## Layout

- Header on the page background: on Home, Zoeken and Favorieten the logo and page name; on detail pages
  a back button, a link to where the page belongs (the club of a team, the team or poule of a match) and
  the favourite star. Pages set these with `usePageHeader()`.
- Bottom navigation: Home, Zoeken, Favorieten.
- Content column of at most 672 px (`max-w-2xl`).

## Building blocks

`AppChip` (filter chip or link), `AppTabs` (underline tabs), `ResultBadge`, `TeamForm` (last five and
streak), `TeamRank` ("1e · 35 pt · 11–2"), `MatchRow` (date column, result, score or time),
`MatchBrief` (one labelled match row on a favourite card), `MatchTodayCard`, `MatchStatus`, `MatchHero`,
`StandingsTable`, `RouteButton`.
