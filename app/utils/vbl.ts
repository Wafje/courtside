import type { ClubTeam, MatchSummary, Standing } from '#shared/types/vbl'

/** Club logo (small), served by VBL. */
export const logoUrl = (clubId: string | null | undefined): string | undefined =>
  clubId ? `https://vblcb.wisseq.eu/vbldata/organisatie/${clubId}_Small.jpg` : undefined

/** `58–70`; `?–?` for a played match without a readable result; empty when not played. */
export const formatScore = (match: Pick<MatchSummary, 'score' | 'played'>): string => {
  if (match.score) {
    return `${match.score.home}–${match.score.away}`
  }
  return match.played ? '?–?' : ''
}

/** The other team of a match, seen from `teamId`. */
export const opponentOf = (match: MatchSummary, teamId: string) =>
  (match.home.id === teamId ? match.away : match.home)

/** The winning side of a played match with a score; `null` for a draw or no score. */
export const winnerOf = (match: Pick<MatchSummary, 'score'>): 'home' | 'away' | null => {
  const { score } = match
  if (!score || score.home === score.away) {
    return null
  }
  return score.home > score.away ? 'home' : 'away'
}

/** Path segment for a VBL GUID. Team GUIDs contain spaces, so always encode. */
export const encodeGuid = (guid: string): string => encodeURIComponent(guid)

// --- Routes -----------------------------------------------------------------------------

export const clubPath = (id: string) => `/club/${encodeGuid(id)}`
export const teamPath = (id: string) => `/team/${encodeGuid(id)}`
export const poulePath = (id: string) => `/poule/${encodeGuid(id)}`
/** `from`: the team whose point of view the match was opened from (for breadcrumbs). */
export const matchPath = (id: string, from?: string) =>
  from ? { path: `/match/${encodeGuid(id)}`, query: { from } } : `/match/${encodeGuid(id)}`

// --- A team's point of view -------------------------------------------------------------

export type Result = 'W' | 'D' | 'L'

export const isHomeTeam = (match: MatchSummary, teamId: string) => match.home.id === teamId

/** Win, draw or loss for `teamId`; `null` when not played or the team didn't play. */
export const resultFor = (match: MatchSummary, teamId: string): Result | null => {
  const { score } = match
  if (!score || (match.home.id !== teamId && match.away.id !== teamId)) {
    return null
  }
  const [own, other] = isHomeTeam(match, teamId) ? [score.home, score.away] : [score.away, score.home]
  return own > other ? 'W' : own < other ? 'L' : 'D'
}

export type Competition = 'league' | 'cup' | 'friendly'

/** The team's first poule is its league, its other poules are cup rounds, anything else is a friendly. */
export const competitionOf = (match: MatchSummary, team: Pick<ClubTeam, 'poules'>): Competition => {
  const index = team.poules.findIndex(p => p.id === match.poule.id)
  return index === 0 ? 'league' : index > 0 ? 'cup' : 'friendly'
}

/** Results of the last `count` played official (league and cup) matches, oldest first. */
export const recentForm = (matches: MatchSummary[], team: Pick<ClubTeam, 'id' | 'poules'>, count = 5) =>
  matches
    .filter(m => competitionOf(m, team) !== 'friendly')
    .map(m => ({ match: m, result: resultFor(m, team.id) }))
    .filter((r): r is { match: MatchSummary, result: Result } => r.result !== null)
    .slice(-count)

/** The current run of identical results, e.g. `{ result: 'W', length: 3 }`. */
export const currentStreak = (results: Result[]): { result: Result, length: number } | null => {
  const last = results.at(-1)
  if (!last) {
    return null
  }
  let length = 0
  for (let i = results.length - 1; i >= 0 && results[i] === last; i--) {
    length++
  }
  return { result: last, length }
}

/** The team's row in a standings table. */
export const standingOf = (standings: Standing[] | null | undefined, teamId: string) =>
  standings?.find(s => s.team.id === teamId) ?? null

/** Index of the most recent played match in a chronological list, or -1. */
export const lastPlayedIndex = (matches: MatchSummary[]) => matches.findLastIndex(m => m.played)

// --- Colours ----------------------------------------------------------------------------

const NEUTRAL = '#374151'

/** Background and readable text colour for a club or team colour (`#rrggbb`), with a neutral fallback. */
export const accentStyle = (colour: string | null | undefined) => {
  const background = colour ?? NEUTRAL
  const [r, g, b] = [1, 3, 5].map(i => Number.parseInt(background.slice(i, i + 2), 16) / 255) as [number, number, number]
  // Relative luminance (WCAG); light colours get dark text.
  const linear = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  const luminance = 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
  return { backgroundColor: background, color: luminance > 0.4 ? '#111827' : '#ffffff' }
}

/**
 * VBL hides the standings of (youth) poules from anonymous users: the teams are listed with
 * all zeros although matches have been played. Seen when the poule has a played match.
 */
export const standingsHidden = (standings: Standing[], pouleId: string, matches: MatchSummary[] | null | undefined) =>
  standings.every(s => s.played === 0)
  && (matches ?? []).some(m => m.poule.id === pouleId && m.played)

/**
 * Basketbal Vlaanderen's own calendar feed of a team (the "Exporteer wedstrijdprogramma" link on
 * vblweb.wisseq.eu). Their site writes the team GUID with its spaces as zeros: `BVBL1441HSE001`.
 */
export const vblCalendarUrl = (teamId: string, scheme: 'webcal' | 'https' = 'webcal') =>
  `${scheme}://vblcal.wisseq.eu/vblcalsync/calsync.aspx?guid=${encodeURIComponent(teamId.replace(/ /g, '0'))}`

/** Google Calendar's "add by URL" for a feed. */
export const googleCalendarUrl = (feedUrl: string) =>
  `https://www.google.com/calendar/render?cid=${encodeURIComponent(feedUrl)}`

/** Live window after the start time; a basketball match takes under two hours. */
const LIVE_WINDOW_MS = 3 * 60 * 60 * 1000

/**
 * A match is live from its start time until it has a result (at most 3 hours).
 * VBL's own live fields (`liveStand`, `liveStats`) are not filled in, so this is a guess from the schedule.
 */
export const isLive = (match: Pick<MatchSummary, 'played' | 'timestamp'>, now = Date.now()) =>
  !match.played && match.timestamp !== null && now >= match.timestamp && now - match.timestamp < LIVE_WINDOW_MS

/** Label for a period: quarters `K1`-`K4`, overtimes `V1`, `V2`, ... */
export const periodKey = (period: number) => (period <= 4 ? { key: 'quarter', n: period } : { key: 'overtime', n: period - 4 })
