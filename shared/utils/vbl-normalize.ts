/**
 * Raw VBL response shapes (only the fields we read) and their conversion to the app models
 * in `shared/types/vbl.ts`. Only listed fields are copied, so personal data in the raw
 * responses (`AccountInfo`, `GebDat`, board members, ...) never reaches components,
 * the cache or storage.
 */
import type {
  BoxScore,
  BoxScorePlayer,
  Club,
  ClubTeam,
  Match,
  MatchSummary,
  PeriodScore,
  Poule,
  PouleRef,
  Score,
  ScorePoint,
  SearchResult,
  StaffMember,
  Standing,
  TeamRef,
  TeamSheet,
  TeamTotals,
  Venue
} from '#shared/types/vbl'

// --- Raw shapes -------------------------------------------------------------------------

export interface RawPouleRef { guid: string, naam: string }

export interface RawAddress {
  straat?: string | null
  huisNr?: string | null
  huisNrToev?: string | null
  postcode?: string | null
  plaats?: string | null
}

export interface RawVenue {
  guid?: string | null
  naam?: string | null
  adres?: RawAddress | null
}

export interface RawOrgTeam {
  guid: string
  naam: string
  categorie?: string | null
  poules?: RawPouleRef[] | null
  shirtKleur?: string | null
}

/** Also has `email` and `bestuur` (board members): deliberately not read. */
export interface RawOrg {
  guid: string
  naam: string
  plaats?: string | null
  adres?: RawAddress | null
  website?: string | null
  shirtKleur?: string | null
  accomms?: RawVenue[] | null
  teams?: RawOrgTeam[] | null
}

/** A row of `TeamMatchesByGuid`. */
export interface RawTeamMatch {
  guid: string
  tTGUID: string
  tTNaam: string
  tUGUID: string
  tUNaam: string
  datumString?: string | null
  beginTijd?: string | null
  jsDTCode?: number | null
  gespeeld?: string | null
  uitslag?: string | null
  accGUID?: string | null
  accNaam?: string | null
  pouleGUID?: string | null
  pouleNaam?: string | null
}

/** The match object of `MatchByWedGuid` (no longer wrapped in `doc` since 2026). */
export interface RawMatch {
  guid: string
  teamThuisGUID: string
  teamThuisNaam: string
  teamUitGUID: string
  teamUitNaam: string
  datumString?: string | null
  beginTijd?: string | null
  jsDTCode?: number | null
  gespeeld?: string | null
  uitslag?: string | null
  pouleGUID?: string | null
  pouleNaam?: string | null
  wedOff?: string[] | null
  accommodatieDoc?: RawVenue | null
}

export interface RawPouleTeam {
  guid: string
  naam: string
  rangNr?: string | null
  wedAant?: string | null
  wedWinst?: string | null
  wedGelijk?: string | null
  wedVerloren?: string | null
  ptVoor?: string | null
  ptTegen?: string | null
  wedPunt?: string | null
}

export interface RawPoule {
  guid: string
  naam: string
  teams?: RawPouleTeam[] | null
  relatedPoules?: Array<{ pouleGUID: string, naam: string }> | null
}

export interface RawParticipant {
  RelGUID: string
  Naam: string
  RugNr?: string | null
  /** `S` player, `C` coach, `A` assistant, `D` delegate. */
  Functie?: string | null
  /** `Y` when in the starting five. */
  Rol1e5?: string | null
  /** `Y` for the captain. */
  RolAanv?: string | null
}

export interface RawParticipants {
  TtDeel?: RawParticipant[] | null
  TuDeel?: RawParticipant[] | null
}

export interface RawEvent {
  /** 10 score, 20 timeout, 30 foul, 40 period, 50 substitution, 60 remark. */
  GebType: number
  /** 1-4 quarters, 5+ overtime, 99 after the match. */
  Periode?: number | null
  /** 1-10 within the period. */
  Minuut?: number | null
  /** `T` home, `U` away, `X` none. */
  TofU: string
  RelGUID?: string | null
  Text?: string | null
}

export interface RawEvents {
  GebNis?: RawEvent[] | null
}

export interface RawSearchHit {
  Guid: string
  Naam: string
  /** `Team` or `Reeks` (poule). */
  Type: string
  Cat?: string | null
}

// --- Helpers ----------------------------------------------------------------------------

/** `BVBL1441HSE  1` -> `BVBL1441`. */
export const clubIdFromGuid = (guid: string | null | undefined): string | null =>
  guid?.match(/^BVBL\d+/)?.[0] ?? null

const teamRef = (id: string, name: string): TeamRef => ({ id, name, clubId: clubIdFromGuid(id) })

const pouleRef = (raw: RawPouleRef): PouleRef => ({ id: raw.guid, name: raw.naam.trim() })

/** `" 58- 70"` -> `{ home: 58, away: 70 }`; empty or unreadable -> `null`. */
export const parseScore = (raw: string | null | undefined): Score | null => {
  const numbers = raw?.match(/\d+/g)
  if (!numbers || numbers.length !== 2) {
    return null
  }
  return { home: Number(numbers[0]), away: Number(numbers[1]) }
}

/** `13-12-2026` -> `2026-12-13`. */
const parseDate = (raw: string | null | undefined): string | null => {
  const match = raw?.match(/^(\d{2})-(\d{2})-(\d{4})$/)
  return match ? `${match[3]}-${match[2]}-${match[1]}` : null
}

/** `15.00` -> `15:00`. */
const parseTime = (raw: string | null | undefined): string | null => {
  const match = raw?.match(/^(\d{1,2})\.(\d{2})$/)
  return match ? `${match[1]!.padStart(2, '0')}:${match[2]}` : null
}

/** `122` + `2` -> `122/2` (Belgian box number); `122` + `A` -> `122A`. */
const houseNumber = (number: string | null | undefined, addition: string | null | undefined): string => {
  const nr = number?.trim() ?? ''
  const extra = addition?.trim() ?? ''
  if (!nr || !extra) {
    return nr
  }
  return /^\d+$/.test(extra) ? `${nr}/${extra}` : `${nr}${extra}`
}

const formatAddress = (address: RawAddress | null | undefined): string =>
  [address?.straat?.trim(), houseNumber(address?.huisNr, address?.huisNrToev), address?.postcode, address?.plaats?.trim()]
    .filter(Boolean)
    .join(' ')

export const normalizeVenue = (raw: RawVenue): Venue =>
  ({ id: raw.guid ?? null, name: raw.naam ?? null, address: formatAddress(raw.adres) })

const colour = (raw: string | null | undefined): string | null =>
  raw && /^#[0-9a-f]{6}$/i.test(raw.trim()) ? raw.trim().toLowerCase() : null

/** Add a scheme to bare domains (`www.example.be`); drop anything that isn't http(s). */
const website = (raw: string | null | undefined): string | null => {
  const value = raw?.trim()
  if (!value) {
    return null
  }
  const url = /^https?:\/\//i.test(value) ? value : `https://${value}`
  return URL.canParse(url) ? url : null
}

const toNumber = (raw: string | null | undefined): number => Number(raw?.trim() || 0) || 0

const isPlayed = (gespeeld: string | null | undefined, score: Score | null) =>
  gespeeld === 'G' || score !== null

// --- Normalizers ------------------------------------------------------------------------

export const normalizeClubTeam = (raw: RawOrgTeam, clubName: string): ClubTeam => ({
  id: raw.guid,
  name: raw.naam,
  shortName: raw.naam.replace(clubName, '').trim() || raw.naam,
  category: raw.categorie?.replace(/\s+/g, ' ').trim() ?? '',
  poules: (raw.poules ?? []).map(pouleRef),
  colour: colour(raw.shirtKleur),
})

/**
 * Sort key of a team from its id, e.g. `BVBL1441HSE  1`: men's seniors (HSE) first, then women's
 * seniors (DSE), then youth from old to young (J21, M19, J18, …). At the same age boys (J) come
 * before girls (M) and mixed (G). Unknown codes (e.g. ROL, wheelchair basketball) go last.
 * Within a code, teams follow their number: A, B, C, …
 */
const teamSortKey = (id: string): [number, number, number, string, number] => {
  const match = /^[A-Z]+\d+([A-Z]{3}|[A-Z]\d{2})\s*(\d+)$/.exec(id.trim())
  const code = match?.[1] ?? ''
  const number = Number(match?.[2] ?? 0)
  if (code === 'HSE') return [0, 0, 0, '', number]
  if (code === 'DSE') return [1, 0, 0, '', number]
  const youth = /^([JMG])(\d{2})$/.exec(code)
  if (youth) return [2, -Number(youth[2]), 'JMG'.indexOf(youth[1]!), '', number]
  return [3, 0, 0, code, number]
}

const compareKeys = (a: ReturnType<typeof teamSortKey>, b: ReturnType<typeof teamSortKey>): number => {
  for (let i = 0; i < a.length; i++) {
    const x = a[i]!
    const y = b[i]!
    if (x !== y) return typeof x === 'string' ? x.localeCompare(y as string) : x - (y as number)
  }
  return 0
}

export const compareClubTeams = (a: { id: string }, b: { id: string }): number =>
  compareKeys(teamSortKey(a.id), teamSortKey(b.id))

export const normalizeClub = (raw: RawOrg): Club => ({
  id: raw.guid,
  name: raw.naam,
  city: raw.plaats ?? null,
  address: formatAddress(raw.adres) || null,
  website: website(raw.website),
  colour: colour(raw.shirtKleur),
  venues: (raw.accomms ?? []).map(normalizeVenue),
  teams: (raw.teams ?? []).map(team => normalizeClubTeam(team, raw.naam)).sort(compareClubTeams),
})

export const normalizeTeamMatch = (raw: RawTeamMatch): MatchSummary => {
  const score = parseScore(raw.uitslag)
  return {
    id: raw.guid,
    date: parseDate(raw.datumString),
    time: parseTime(raw.beginTijd),
    timestamp: raw.jsDTCode ?? null,
    home: teamRef(raw.tTGUID, raw.tTNaam),
    away: teamRef(raw.tUGUID, raw.tUNaam),
    score,
    played: isPlayed(raw.gespeeld, score),
    poule: { id: raw.pouleGUID ?? '', name: raw.pouleNaam?.trim() ?? '' },
    venueId: raw.accGUID ?? null,
    venueName: raw.accNaam ?? null,
  }
}

export const normalizeMatch = (raw: RawMatch): Match => {
  const score = parseScore(raw.uitslag)
  const venue = raw.accommodatieDoc
  return {
    id: raw.guid,
    date: parseDate(raw.datumString),
    time: parseTime(raw.beginTijd),
    timestamp: raw.jsDTCode ?? null,
    home: teamRef(raw.teamThuisGUID, raw.teamThuisNaam),
    away: teamRef(raw.teamUitGUID, raw.teamUitNaam),
    score,
    played: isPlayed(raw.gespeeld, score),
    poule: { id: raw.pouleGUID ?? '', name: raw.pouleNaam?.trim() ?? '' },
    venueId: venue?.guid ?? null,
    venueName: venue?.naam ?? null,
    venue: venue ? normalizeVenue(venue) : null,
    referees: raw.wedOff ?? [],
  }
}

export const normalizePoule = (raw: RawPoule): Poule => ({
  id: raw.guid,
  name: raw.naam.trim(),
  standings: (raw.teams ?? []).map((team): Standing => ({
    rank: team.rangNr?.trim() ? Number(team.rangNr.trim()) : null,
    team: teamRef(team.guid, team.naam),
    played: toNumber(team.wedAant),
    won: toNumber(team.wedWinst),
    drawn: toNumber(team.wedGelijk),
    lost: toNumber(team.wedVerloren),
    pointsFor: toNumber(team.ptVoor),
    pointsAgainst: toNumber(team.ptTegen),
    points: toNumber(team.wedPunt),
  })),
  related: (raw.relatedPoules ?? [])
    .filter(p => p.pouleGUID !== raw.guid)
    .map(p => ({ id: p.pouleGUID, name: p.naam.trim() })),
})

/**
 * Per-player points, fouls and three-pointers, from the participants and the event log.
 * Only players (`Functie` `S`) are listed; events of coaches and the bench are ignored.
 */
const periodLength = (period: number) => (period <= 4 ? 10 : 5)
const periodStart = (period: number) => {
  let start = 0
  for (let p = 1; p < period; p++) start += periodLength(p)
  return start
}

/**
 * Minutes on court per player from substitution events (`GebType` 50, `in`/`uit`).
 *
 * Times are whole minutes, and scorers log a line change in any order: sometimes all outs in one
 * minute and the ins in the next, sometimes ins first. So substitutions are paired: a player who
 * goes out stays on the clock until a replacement comes in, and an out while six are on the clock
 * ends at once. Each period starts with its lineup (`in` at minute 1 before anything else happens)
 * and closes everyone still on court at its end. Accurate to about a minute per stint.
 */
export const minutesPlayed = (events: RawEvent[], side: 'T' | 'U'): Map<string, number> => {
  const minutes = new Map<string, number>()
  const add = (id: string, value: number) => minutes.set(id, (minutes.get(id) ?? 0) + value)
  const onCourt = new Map<string, number>()
  let pendingOut: string[] = []
  let period: number | null = null
  let periodStarted = false

  const closePeriod = (p: number) => {
    const end = periodStart(p) + periodLength(p)
    for (const [id, since] of onCourt) add(id, end - since)
    onCourt.clear()
    pendingOut = []
  }

  for (const event of events) {
    const p = Number(event.Periode)
    if (!(p >= 1 && p < 99)) continue
    if (p !== period) {
      if (period !== null) closePeriod(period)
      period = p
      periodStarted = false
    }
    if (event.GebType !== 50) {
      if (event.GebType === 10 || event.GebType === 20 || event.GebType === 30) periodStarted = true
      continue
    }
    if (event.TofU !== side || !event.RelGUID) continue
    const id = event.RelGUID
    const minute = Math.min(Math.max(Number(event.Minuut) || 1, 1), periodLength(p))
    const time = periodStart(p) + minute - 0.5

    if (event.Text?.trim() === 'in') {
      if (onCourt.has(id)) continue
      let since = time
      if (!periodStarted && minute === 1) {
        since = periodStart(p)
      }
      else if (pendingOut.length) {
        const out = pendingOut.shift()!
        add(out, time - onCourt.get(out)!)
        onCourt.delete(out)
      }
      onCourt.set(id, since)
    }
    else if (event.Text?.trim() === 'uit' && onCourt.has(id) && !pendingOut.includes(id)) {
      if (onCourt.size - pendingOut.length > 5) {
        add(id, time - onCourt.get(id)!)
        onCourt.delete(id)
      }
      else {
        pendingOut.push(id)
      }
    }
  }
  if (period !== null) closePeriod(period)
  return minutes
}

/**
 * The starting five from the score sheet: players who go `in` during the first period before
 * anything else happens (score, timeout or foul). `null` unless exactly five are found.
 * Scorers sometimes forget to tick a starter (`Rol1e5`), but the opening lineup is always entered.
 */
export const openingLineup = (events: RawEvent[], side: 'T' | 'U'): Set<string> | null => {
  const lineup = new Set<string>()
  for (const event of events) {
    const p = Number(event.Periode)
    if (!(p >= 1 && p < 99)) continue
    if (p !== 1 || event.GebType === 10 || event.GebType === 20 || event.GebType === 30) break
    if (event.GebType === 50 && event.TofU === side && event.RelGUID && event.Text?.trim() === 'in') {
      lineup.add(event.RelGUID)
    }
  }
  return lineup.size === 5 ? lineup : null
}

const emptyTotals = (): TeamTotals => ({ points: 0, freeThrows: 0, twos: 0, threes: 0, fouls: 0, timeouts: 0 })

const sheet = (raw: RawParticipant[] | null | undefined) => {
  const players = new Map<string, BoxScorePlayer>()
  const staff: StaffMember[] = []
  for (const p of raw ?? []) {
    if (p.Functie === 'S') {
      players.set(p.RelGUID, {
        id: p.RelGUID,
        number: p.RugNr?.trim() ? Number(p.RugNr) : null,
        name: p.Naam,
        points: 0,
        fouls: 0,
        threes: 0,
        freeThrows: 0,
        minutes: null,
        starter: p.Rol1e5 === 'Y',
        captain: p.RolAanv === 'Y',
      })
    }
    else if ((p.Functie === 'C' || p.Functie === 'A') && p.Naam?.trim()) {
      staff.push({ id: p.RelGUID, name: p.Naam, role: p.Functie === 'C' ? 'coach' : 'assistant' })
    }
  }
  // Head coach first.
  staff.sort((a, b) => Number(a.role === 'assistant') - Number(b.role === 'assistant'))
  return { players, staff, totals: emptyTotals() }
}

/**
 * Box score, period scores and score flow from the digital score sheet.
 * Events are chronological; a score event's text is "<points> (<home>-<away>)", e.g. "3 (2-7)".
 */
export const buildBoxScore = (participants: RawParticipants | null, events: RawEvents | null): BoxScore => {
  const home = sheet(participants?.TtDeel)
  const away = sheet(participants?.TuDeel)
  const periods = new Map<number, PeriodScore>()
  const flow: ScorePoint[] = []
  const running = { home: 0, away: 0 }

  const periodOf = (event: RawEvent) => {
    const period = Number(event.Periode)
    return period >= 1 && period < 99 ? period : null
  }

  for (const event of events?.GebNis ?? []) {
    const period = periodOf(event)
    if (period && (event.GebType === 10 || event.GebType === 40) && !periods.has(period)) {
      periods.set(period, { period, home: 0, away: 0 })
    }
    const side = event.TofU === 'T' ? 'home' : event.TofU === 'U' ? 'away' : null
    if (!side) {
      continue
    }
    const team = side === 'home' ? home : away
    const player = event.RelGUID ? team.players.get(event.RelGUID) : undefined

    if (event.GebType === 10) {
      const text = event.Text ?? ''
      // "3 (8-4)" is a basket; "-3 (8-4)" corrects an earlier one (scorers fix a wrong value that way).
      const points = Number(text.match(/^\s*(-?\d+)/)?.[1] ?? 0)
      const value = Math.abs(points)
      const count = Math.sign(points)
      team.totals.points += points
      if (value === 1) team.totals.freeThrows += count
      else if (value === 2) team.totals.twos += count
      else if (value === 3) team.totals.threes += count
      if (player) {
        player.points += points
        if (value === 3) player.threes += count
        if (value === 1) player.freeThrows += count
      }
      if (period) {
        periods.get(period)![side] += points
      }
      // A correction's text still shows the old score; the next basket's text has the right one.
      if (points <= 0) {
        running[side] += points
        continue
      }
      // The running score in the text is authoritative; fall back to adding up.
      const score = text.match(/\((\d+)\s*-\s*(\d+)\)/)
      running[side] += points
      if (score) {
        running.home = Number(score[1])
        running.away = Number(score[2])
      }
      if (period) {
        flow.push({ period, minute: Number(event.Minuut) || 1, home: running.home, away: running.away, side, points })
      }
    }
    else if (event.GebType === 20) {
      team.totals.timeouts += 1
    }
    else if (event.GebType === 30) {
      team.totals.fouls += 1
      if (player) {
        player.fouls += 1
      }
    }
  }

  // Starters from the opening lineup when the score sheet has one; else the `Rol1e5` flag.
  for (const [team, side] of [[home, 'T'], [away, 'U']] as const) {
    const lineup = openingLineup(events?.GebNis ?? [], side)
    if (lineup && [...lineup].every(id => team.players.has(id))) {
      for (const player of team.players.values()) player.starter = lineup.has(player.id)
    }
  }

  // Minutes played, only when they add up to five players for the whole match (within 5 %).
  const lastPeriod = Math.max(4, ...periods.keys())
  const playerMinutes = periodStart(lastPeriod) * 5 + periodLength(lastPeriod) * 5
  for (const [team, side] of [[home, 'T'], [away, 'U']] as const) {
    const minutes = minutesPlayed(events?.GebNis ?? [], side)
    const total = [...minutes.values()].reduce((sum, m) => sum + m, 0)
    if (Math.abs(total - playerMinutes) <= playerMinutes * 0.05) {
      for (const player of team.players.values()) {
        player.minutes = Math.round(minutes.get(player.id) ?? 0)
      }
    }
  }

  const toSheet = (team: ReturnType<typeof sheet>): TeamSheet =>
    ({ players: [...team.players.values()], staff: team.staff, totals: team.totals })

  return {
    home: toSheet(home),
    away: toSheet(away),
    periods: [...periods.values()].sort((a, b) => a.period - b.period),
    flow,
  }
}

export const normalizeSearchHit = (raw: RawSearchHit): SearchResult | null => {
  const type = raw.Type === 'Team' ? 'team' : raw.Type === 'Reeks' ? 'poule' : null
  return type
    ? {
        id: raw.Guid,
        name: raw.Naam,
        type,
        category: raw.Cat?.replace(/\s+/g, ' ').trim() || null,
        clubId: type === 'team' ? clubIdFromGuid(raw.Guid) : null,
      }
    : null
}

/** Words all names start with: `["KB Avelgem HSE A", "KB Avelgem G08 A"]` -> `KB Avelgem`. */
const commonWords = (names: string[]) => {
  const [first = [], ...rest] = names.map(name => name.split(/\s+/))
  let length = first.length
  for (const words of rest) {
    let i = 0
    while (i < length && words[i] === first[i]) {
      i++
    }
    length = i
  }
  return first.slice(0, length).join(' ')
}

/**
 * Clubs from team hits: one per club ID. The club name is what the team names have in common;
 * with a single team, its name without the team code (`... HSE A`).
 */
export const clubsFromTeamHits = (teams: SearchResult[]): SearchResult[] => {
  const byClub = new Map<string, string[]>()
  for (const team of teams) {
    if (team.type === 'team' && team.clubId) {
      byClub.set(team.clubId, [...(byClub.get(team.clubId) ?? []), team.name])
    }
  }
  return [...byClub].map(([clubId, names]) => ({
    id: clubId,
    name: (names.length > 1 ? commonWords(names) : names[0]!.replace(/\s+\S+\s+[A-Z]$/, '')) || names[0]!,
    type: 'club' as const,
    category: null,
    clubId,
  }))
}
