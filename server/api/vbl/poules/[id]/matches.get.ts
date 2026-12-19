import type { MatchSummary } from '#shared/types/vbl'
import type { RawPoule, RawTeamMatch } from '../../../../utils/vbl-normalize'

/**
 * All matches of a poule, oldest first. VBL has no endpoint for this, so it combines the
 * match lists of every team in the poule (one request per team; cached).
 */
export default defineCachedEventHandler(async (event): Promise<MatchSummary[]> => {
  const id = getGuidParam(event)
  const poule = (await vblGet<RawPoule[]>('pouleByGuid', { pouleguid: id }))?.[0]
  if (!poule) {
    throw notFound('Poule')
  }
  const lists = await Promise.all((poule.teams ?? []).map(team =>
    vblGet<RawTeamMatch[]>('TeamMatchesByGuid', { teamguid: team.guid })
  ))
  const matches = new Map<string, MatchSummary>()
  for (const raw of lists.flat()) {
    if (raw?.pouleGUID === id && !matches.has(raw.guid)) {
      matches.set(raw.guid, normalizeTeamMatch(raw))
    }
  }
  return [...matches.values()].sort((a, b) => (a.timestamp ?? 0) - (b.timestamp ?? 0))
}, { name: 'vbl-poule-matches', maxAge: 10 * 60, swr: true })
