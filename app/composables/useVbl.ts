/**
 * VBL data for pages and components, through `vbl` (`app/utils/vblApi.ts`), which calls
 * VBL directly from the browser. Each returns Nuxt's `useAsyncData` result: `data`, `error`,
 * `status` and `refresh`. The key follows the id, so the data reloads when the id changes.
 */
type Id = MaybeRefOrGetter<string>

const load = <T>(name: string, id: Id, fetcher: (id: string) => Promise<T>) =>
  useAsyncData(() => `vbl-${name}-${toValue(id)}`, () => fetcher(toValue(id)))

export const useClub = (id: Id) => load('club', id, vbl.club)
export const useTeam = (id: Id) => load('team', id, vbl.team)
export const useTeamMatches = (id: Id) => load('team-matches', id, vbl.teamMatches)
export const usePouleMatches = (id: Id) => load('poule-matches', id, vbl.pouleMatches)
export const useMatch = (id: Id) => load('match', id, vbl.match)
export const useBoxScore = (id: Id) => load('boxscore', id, vbl.boxScore)

/**
 * A poule with standings. The id may be `null` (e.g. while it depends on another request):
 * then `data` is `null`, and the poule loads as soon as the id is known.
 */
export const usePoule = (id: MaybeRefOrGetter<string | null | undefined>) =>
  useAsyncData(
    () => `vbl-poule-${toValue(id) ?? 'none'}`,
    () => {
      const pouleId = toValue(id)
      return pouleId ? vbl.poule(pouleId) : Promise.resolve(null)
    }
  )
