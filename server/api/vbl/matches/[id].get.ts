import type { RawMatch } from '../../../utils/vbl-normalize'

type RawMatchItem = RawMatch | { doc?: RawMatch, _default?: RawMatch }

/** One match: teams, date, score, venue and referees. */
export default defineCachedEventHandler(async (event) => {
  const id = getGuidParam(event)
  const raw = await vblGet<RawMatchItem[]>('MatchByWedGuid', { issguid: id })
  const item = raw?.[0]
  // The match used to be wrapped in `doc`; another endpoint wraps it in `_default`. Accept all three.
  const match = item && ('guid' in item ? item : item.doc ?? item._default)
  if (!match) {
    throw notFound('Match')
  }
  return normalizeMatch(match)
}, { name: 'vbl-match', maxAge: 60, swr: true })
