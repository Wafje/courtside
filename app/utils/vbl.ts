import type { MatchSummary } from '#shared/types/vbl'

/** Club logo (small), served by VBL. */
export const logoUrl = (clubId: string | null | undefined): string | undefined =>
  clubId ? `https://vblcb.wisseq.eu/vbldata/organisatie/${clubId}_Small.jpg` : undefined

/** `58 - 70`; `? - ?` for a played match without a readable result; empty when not played. */
export const formatScore = (match: Pick<MatchSummary, 'score' | 'played'>): string => {
  if (match.score) {
    return `${match.score.home} - ${match.score.away}`
  }
  return match.played ? '? - ?' : ''
}

/** Path segment for a VBL GUID. Team GUIDs contain spaces, so always encode. */
export const encodeGuid = (guid: string): string => encodeURIComponent(guid)
