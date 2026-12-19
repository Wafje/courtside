import type { RawTeamMatch } from '../../../../utils/vbl-normalize'

/** All matches of a team (league, cup and friendlies), oldest first. */
export default defineCachedEventHandler(async (event) => {
  const id = getGuidParam(event)
  const raw = await vblGet<RawTeamMatch[]>('TeamMatchesByGuid', { teamguid: id })
  return (raw ?? [])
    .map(normalizeTeamMatch)
    .sort((a, b) => (a.timestamp ?? 0) - (b.timestamp ?? 0))
}, vblCache('team-matches', 5 * 60))
