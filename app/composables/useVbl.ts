/**
 * Typed access to the app's VBL API routes (`server/api/vbl/`).
 * Each returns Nuxt's `useFetch` result: `data`, `error`, `status` and `refresh`.
 */
import type { BoxScore, Club, Match, MatchSummary, Poule, Team } from '#shared/types/vbl'

const api = (path: string, id: MaybeRefOrGetter<string>) => () => `/api/vbl/${path}/${encodeGuid(toValue(id))}`

export const useClub = (id: MaybeRefOrGetter<string>) =>
  useFetch<Club>(api('clubs', id))

export const useTeam = (id: MaybeRefOrGetter<string>) =>
  useFetch<Team>(api('teams', id))

export const useTeamMatches = (id: MaybeRefOrGetter<string>) =>
  useFetch<MatchSummary[]>(() => `${api('teams', id)()}/matches`)

/**
 * A poule with standings. The id may be `null` (e.g. while it depends on another request):
 * then `data` is `null`, and the poule loads as soon as the id is known.
 */
export const usePoule = (id: MaybeRefOrGetter<string | null | undefined>) =>
  useAsyncData(
    () => `vbl-poule-${toValue(id) ?? 'none'}`,
    () => {
      const pouleId = toValue(id)
      return pouleId ? $fetch<Poule>(`/api/vbl/poules/${encodeGuid(pouleId)}`) : Promise.resolve(null)
    }
  )

export const usePouleMatches = (id: MaybeRefOrGetter<string>) =>
  useFetch<MatchSummary[]>(() => `${api('poules', id)()}/matches`)

export const useMatch = (id: MaybeRefOrGetter<string>) =>
  useFetch<Match>(api('matches', id))

export const useBoxScore = (id: MaybeRefOrGetter<string>) =>
  useFetch<BoxScore>(() => `${api('matches', id)()}/boxscore`)
