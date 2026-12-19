/**
 * Raw VBL response shapes (only the fields we read) and their conversion to the app models
 * in `shared/types/vbl.ts`. Only listed fields are copied, so personal data in the raw
 * responses (`AccountInfo`, `GebDat`, ...) never reaches the client.
 */
import type {
  BoxScore,
  BoxScorePlayer,
  Club,
  ClubTeam,
  Match,
  MatchSummary,
  Poule,
  PouleRef,
  Score,
  SearchResult,
  Standing,
  TeamRef,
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
}

export interface RawParticipants {
  TtDeel?: RawParticipant[] | null
  TuDeel?: RawParticipant[] | null
}

export interface RawEvent {
  /** 10 score, 20 timeout, 30 foul, 40 period, 50 substitution, 60 remark. */
  GebType: number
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

const normalizeVenue = (raw: RawVenue): Venue => ({ name: raw.naam ?? null, address: formatAddress(raw.adres) })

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

export const normalizeClub = (raw: RawOrg): Club => ({
  id: raw.guid,
  name: raw.naam,
  city: raw.plaats ?? null,
  address: formatAddress(raw.adres) || null,
  website: website(raw.website),
  colour: colour(raw.shirtKleur),
  venues: (raw.accomms ?? []).map(normalizeVenue),
  teams: (raw.teams ?? []).map(team => normalizeClubTeam(team, raw.naam)),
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
export const buildBoxScore = (participants: RawParticipants | null, events: RawEvents | null): BoxScore => {
  const squad = (raw: RawParticipant[] | null | undefined) => new Map<string, BoxScorePlayer>(
    (raw ?? [])
      .filter(p => p.Functie === 'S')
      .map(p => [p.RelGUID, {
        id: p.RelGUID,
        number: p.RugNr?.trim() ? Number(p.RugNr) : null,
        name: p.Naam,
        points: 0,
        fouls: 0,
        threes: 0,
      }])
  )
  const home = squad(participants?.TtDeel)
  const away = squad(participants?.TuDeel)

  for (const event of events?.GebNis ?? []) {
    const team = event.TofU === 'T' ? home : event.TofU === 'U' ? away : null
    const player = event.RelGUID ? team?.get(event.RelGUID) : undefined
    if (!player) {
      continue
    }
    if (event.GebType === 10) {
      // Text is "<points> (<home>-<away>)", e.g. "3 (2-7)".
      const points = Number(event.Text?.match(/\d+/)?.[0] ?? 0)
      player.points += points
      if (points === 3) {
        player.threes += 1
      }
    }
    else if (event.GebType === 30) {
      player.fouls += 1
    }
  }

  return { home: [...home.values()], away: [...away.values()] }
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
