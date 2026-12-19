/**
 * App-side models for VBL (Basketbal Vlaanderen) data.
 *
 * The server routes in `server/api/vbl/` turn raw wisseq responses into these shapes
 * (see `server/utils/vbl-normalize.ts`). Pages and components only ever see these types.
 * Personal data from the API (email addresses, birth dates) is never part of them.
 */

export interface TeamRef {
  /** Team GUID, e.g. `BVBL1441HSE  1` (contains two spaces). */
  id: string
  name: string
  /** Club GUID, e.g. `BVBL1441`, derived from the team GUID. */
  clubId: string | null
}

export interface PouleRef {
  id: string
  name: string
}

export interface Score {
  home: number
  away: number
}

export interface MatchSummary {
  id: string
  /** Local (Belgian) date, `YYYY-MM-DD`. */
  date: string | null
  /** Local (Belgian) start time, `HH:MM`. */
  time: string | null
  /** Epoch milliseconds, for sorting. */
  timestamp: number | null
  home: TeamRef
  away: TeamRef
  /** `null` until the match has a result. */
  score: Score | null
  played: boolean
  poule: PouleRef
  venueName: string | null
}

export interface Venue {
  name: string | null
  /** One line: street, number, postcode and town. */
  address: string
}

export interface Match extends MatchSummary {
  venue: Venue | null
  referees: string[]
}

export interface BoxScorePlayer {
  /** Player GUID (`RelGUID`); shirt numbers are not unique within a squad. */
  id: string
  number: number | null
  name: string
  points: number
  fouls: number
  threes: number
}

export interface BoxScore {
  home: BoxScorePlayer[]
  away: BoxScorePlayer[]
}

export interface ClubTeam {
  id: string
  name: string
  /** Name without the club name, e.g. `HSE A`. */
  shortName: string
  category: string
  /** The first poule is the league; the others are cup rounds. Friendlies are not listed. */
  poules: PouleRef[]
  /** Shirt colour (`#rrggbb`) when the team has its own. */
  colour: string | null
}

export interface Club {
  id: string
  name: string
  city: string | null
  /** One line: street, number, postcode and town. */
  address: string | null
  website: string | null
  /** Shirt colour (`#rrggbb`). */
  colour: string | null
  venues: Venue[]
  teams: ClubTeam[]
}

export interface Team extends ClubTeam {
  clubId: string
  clubName: string
  clubColour: string | null
}

export interface Standing {
  rank: number | null
  team: TeamRef
  played: number
  won: number
  drawn: number
  lost: number
  pointsFor: number
  pointsAgainst: number
  points: number
}

export interface Poule {
  id: string
  name: string
  standings: Standing[]
  /** Other series at the same level (e.g. series B next to A). */
  related: PouleRef[]
}

export interface SearchResult {
  id: string
  name: string
  /** Clubs are derived from the team hits (VBL's search has no club search). */
  type: 'club' | 'team' | 'poule'
  category: string | null
  /** For clubs and teams. */
  clubId: string | null
}
