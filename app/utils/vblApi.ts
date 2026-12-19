/**
 * The only place that talks to the VBL (wisseq) API. See docs/vbl-api.md.
 *
 * The browser calls VBL directly (VBL allows any origin), so every visitor uses their own
 * IP address against VBL's per-IP rate limits. Results are converted to the app models right
 * away (`shared/utils/vbl-normalize.ts`) and kept in a short-lived in-memory cache per tab,
 * so a visitor doesn't ask VBL for the same data twice. Raw responses are never kept.
 */
import type { BoxScore, Club, Match, MatchSummary, Poule, SearchResult, Team } from '#shared/types/vbl'

const VBL_API = 'https://vblcb.wisseq.eu/VBLCB_WebService/data'

/**
 * Token sent to VBL. Anonymous access uses the literal `na`.
 * Phase 6 (login) replaces this with the signed-in user's token.
 */
const vblToken = () => 'na'

export class VblError extends Error {
  constructor(message: string, readonly statusCode: number, options?: { cause?: unknown }) {
    super(message, options)
    this.name = 'VblError'
  }
}

const notFound = (what: string) => new VblError(`${what} not found`, 404)

const get = async <T>(endpoint: string, query: Record<string, string>): Promise<T | null> => {
  try {
    return await $fetch<T | null>(`${VBL_API}/${endpoint}`, { query })
  }
  catch (cause) {
    throw new VblError(`VBL request failed: ${endpoint}`, 502, { cause })
  }
}

/** PUT a VBL "DWF" endpoint (score sheet, search), which takes the token in a header and in the body. */
const put = async <T>(endpoint: string, body: Record<string, string>): Promise<T | null> => {
  const token = vblToken()
  try {
    return await $fetch<T | null>(`${VBL_API}/${endpoint}`, {
      method: 'PUT',
      headers: { Authorization: token },
      body: { AuthHeader: token, WQVer: 'ddc1.0', CRUD: 'R', ...body },
    })
  }
  catch (cause) {
    throw new VblError(`VBL request failed: ${endpoint}`, 502, { cause })
  }
}

// --- Cache: converted results per key, with a time to live; failures are not kept ---

const cache = new Map<string, { expires: number, value: Promise<unknown> }>()

const cached = <T>(key: string, ttlSeconds: number, load: () => Promise<T>): Promise<T> => {
  const hit = cache.get(key)
  if (hit && hit.expires > Date.now()) {
    return hit.value as Promise<T>
  }
  const value = load()
  cache.set(key, { expires: Date.now() + ttlSeconds * 1000, value })
  value.catch(() => cache.delete(key))
  return value
}

const MINUTE = 60

// --- The API ---

/** A club with its teams and venues. */
const club = (id: string) => cached(`club:${id}`, 60 * MINUTE, async (): Promise<Club> => {
  const raw = (await get<RawOrg[]>('OrgDetailByGuid', { issguid: id }))?.[0]
  if (!raw) throw notFound('Club')
  return normalizeClub(raw)
})

/** A team with its poules, from its club (`TeamDetailByGuid` no longer returns data). */
const team = async (id: string): Promise<Team> => {
  const clubId = clubIdFromGuid(id)
  if (!clubId) throw notFound('Team')
  const parent = await club(clubId)
  const found = parent.teams.find(t => t.id === id)
  if (!found) throw notFound('Team')
  return { ...found, clubId: parent.id, clubName: parent.name, clubColour: parent.colour }
}

/** All matches of a team (league, cup and friendlies), oldest first. */
const teamMatches = (id: string) => cached(`team-matches:${id}`, 5 * MINUTE, async (): Promise<MatchSummary[]> =>
  ((await get<RawTeamMatch[]>('TeamMatchesByGuid', { teamguid: id })) ?? [])
    .map(normalizeTeamMatch)
    .sort((a, b) => (a.timestamp ?? 0) - (b.timestamp ?? 0)))

/** A poule with its standings. */
const poule = (id: string) => cached(`poule:${id}`, 10 * MINUTE, async (): Promise<Poule> => {
  const raw = (await get<RawPoule[]>('pouleByGuid', { pouleguid: id }))?.[0]
  if (!raw) throw notFound('Poule')
  return normalizePoule(raw)
})

/**
 * All matches of a poule, oldest first. VBL has no endpoint for this, so it combines the
 * schedules of every team in the poule (one request per team, shared with the team pages).
 */
const pouleMatches = async (id: string): Promise<MatchSummary[]> => {
  const { standings } = await poule(id)
  const lists = await Promise.all(standings.map(s => teamMatches(s.team.id).catch(() => [])))
  const matches = new Map<string, MatchSummary>()
  for (const match of lists.flat()) {
    if (match.poule.id === id && !matches.has(match.id)) {
      matches.set(match.id, match)
    }
  }
  return [...matches.values()].sort((a, b) => (a.timestamp ?? 0) - (b.timestamp ?? 0))
}

type RawMatchItem = RawMatch | { doc?: RawMatch, _default?: RawMatch }

/** One match: teams, date, score, venue and referees. Short-lived: live pages poll it. */
const match = (id: string) => cached(`match:${id}`, 20, async (): Promise<Match> => {
  const item = (await get<RawMatchItem[]>('MatchByWedGuid', { issguid: id }))?.[0]
  // The match used to be wrapped in `doc`; another endpoint wraps it in `_default`. Accept all three.
  const raw = item && ('guid' in item ? item : item.doc ?? item._default)
  if (!raw) throw notFound('Match')
  return normalizeMatch(raw)
})

/** Box score, team totals, period scores and score flow from the digital score sheet. */
const boxScore = (id: string) => cached(`boxscore:${id}`, 20, async (): Promise<BoxScore> => {
  const [participants, events] = await Promise.all([
    put<RawParticipants>('DwfDeelByWedGuid', { WedGUID: id }),
    put<RawEvents>('DwfVgngByWedGuid', { WedGUID: id })
  ])
  return buildBoxScore(participants, events)
})

/** Search clubs, teams and poules by name (at least 3 characters). Clubs come first. */
const search = (q: string) => cached(`search:${q.trim().toLowerCase()}`, 60 * MINUTE, async (): Promise<SearchResult[]> => {
  const query = q.trim()
  const find = (method: 'Team' | 'Poule') =>
    put<RawSearchHit[]>('WqSearch', { CbBucket: 'iss', ZoekCode: query, ZoekMethode: method })
  const [teams, poules] = await Promise.all([find('Team'), find('Poule')])
  const hits = [...(teams ?? []), ...(poules ?? [])]
    .map(normalizeSearchHit)
    .filter((hit): hit is SearchResult => hit !== null)
  return [...clubsFromTeamHits(hits), ...hits]
})

export const vbl = { club, team, teamMatches, poule, pouleMatches, match, boxScore, search }
