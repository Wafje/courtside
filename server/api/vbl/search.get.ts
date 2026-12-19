import type { SearchResult } from '#shared/types/vbl'
import type { RawSearchHit } from '../../utils/vbl-normalize'

/** Search teams and poules by name: `/api/vbl/search?q=avelgem`. */
export default defineCachedEventHandler(async (event): Promise<SearchResult[]> => {
  const q = String(getQuery(event).q ?? '').trim()
  if (q.length < 3) {
    throw createError({ statusCode: 400, statusMessage: 'Query must be at least 3 characters' })
  }
  const search = (method: 'Team' | 'Poule') =>
    vblPut<RawSearchHit[]>('WqSearch', { CbBucket: 'iss', ZoekCode: q, ZoekMethode: method })
  const [teams, poules] = await Promise.all([search('Team'), search('Poule')])
  return [...(teams ?? []), ...(poules ?? [])]
    .map(normalizeSearchHit)
    .filter((hit): hit is SearchResult => hit !== null)
}, vblCache('search', 60 * 60))
