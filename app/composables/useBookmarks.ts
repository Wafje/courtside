/**
 * Favourites and recently viewed pages, stored on the device (localStorage).
 * Phase 6 can sync them to an account; until then "Favorieten delen" moves them by link.
 */
import { useLocalStorage } from '@vueuse/core'
import type { Club, Poule, Team } from '#shared/types/vbl'

export type BookmarkType = 'club' | 'team' | 'poule'

export interface Bookmark {
  type: BookmarkType
  id: string
  name: string
  /** Club logo to show (clubs and teams). */
  clubId: string | null
  /** Second line, e.g. the team's category. */
  detail?: string | null
}

const RECENT_MAX = 8

// One shared ref per key, so every component sees changes immediately. It lives in its own
// effect scope: created inside a component, its storage watcher would stop when that component unmounts.
let favourites: Ref<Bookmark[]> | undefined
let recent: Ref<Bookmark[]> | undefined
const stored = (key: string) =>
  effectScope(true).run(() => useLocalStorage<Bookmark[]>(key, [], { writeDefaults: false }))!

const sameItem = (a: Pick<Bookmark, 'type' | 'id'>) => (b: Pick<Bookmark, 'type' | 'id'>) =>
  a.type === b.type && a.id === b.id

export const clubBookmark = (club: Pick<Club, 'id' | 'name'>): Bookmark =>
  ({ type: 'club', id: club.id, name: club.name, clubId: club.id })

export const teamBookmark = (team: Pick<Team, 'id' | 'name' | 'clubId' | 'category'>): Bookmark =>
  ({ type: 'team', id: team.id, name: team.name, clubId: team.clubId, detail: team.category })

export const pouleBookmark = (poule: Pick<Poule, 'id' | 'name'>): Bookmark =>
  ({ type: 'poule', id: poule.id, name: poule.name, clubId: null })

export const bookmarkPath = (item: Pick<Bookmark, 'type' | 'id'>) =>
  ({ club: clubPath, team: teamPath, poule: poulePath })[item.type](item.id)

export const useFavourites = () => {
  favourites ??= stored('courtside:favourites')
  const list = favourites

  const isFavourite = (item: Pick<Bookmark, 'type' | 'id'>) => list.value.some(sameItem(item))

  const toggle = (item: Bookmark) => {
    list.value = isFavourite(item)
      ? list.value.filter(other => !sameItem(item)(other))
      : [...list.value, item]
  }

  /** Add items that are not favourites yet; returns how many were added. */
  const addAll = (items: Bookmark[]) => {
    const added = items.filter(item => !isFavourite(item))
    list.value = [...list.value, ...added]
    return added.length
  }

  const remove = (item: Pick<Bookmark, 'type' | 'id'>) => {
    list.value = list.value.filter(other => !sameItem(item)(other))
  }

  /**
   * Put the favourites of one type in the given order (ids). The places of the other
   * types in the list stay the same; ids that are not favourites are ignored.
   */
  const reorder = (type: BookmarkType, ids: string[]) => {
    const ofType = list.value.filter(item => item.type === type)
    const ordered = [
      ...ids.map(id => ofType.find(item => item.id === id)).filter((item): item is Bookmark => Boolean(item)),
      ...ofType.filter(item => !ids.includes(item.id))
    ]
    let next = 0
    list.value = list.value.map(item => (item.type === type ? ordered[next++]! : item))
  }

  /** Move a favourite one place up (-1) or down (+1) among the favourites of its type. */
  const move = (item: Pick<Bookmark, 'type' | 'id'>, delta: -1 | 1) => {
    const ids = list.value.filter(other => other.type === item.type).map(other => other.id)
    const from = ids.indexOf(item.id)
    const to = from + delta
    if (from === -1 || to < 0 || to >= ids.length) {
      return
    }
    ids.splice(to, 0, ...ids.splice(from, 1))
    reorder(item.type, ids)
  }

  return { favourites: readonly(list), isFavourite, toggle, addAll, remove, reorder, move }
}

export const useRecent = () => {
  recent ??= stored('courtside:recent')
  const list = recent

  /** Put an item at the front of the list (most recent first). */
  const record = (item: Bookmark) => {
    list.value = [item, ...list.value.filter(other => !sameItem(item)(other))].slice(0, RECENT_MAX)
  }

  const clear = () => {
    list.value = []
  }

  return { recent: readonly(list), record, clear }
}

/** Record a page in "recently viewed" once its data has loaded. */
export const useRecordVisit = (item: MaybeRefOrGetter<Bookmark | null | undefined>) => {
  const { record } = useRecent()
  watch(() => toValue(item), (value) => {
    if (value) {
      record(value)
    }
  }, { immediate: true })
}

// --- Sharing favourites by link -------------------------------------------------------

const TYPE_CODES: Record<BookmarkType, string> = { club: 'c', team: 't', poule: 'p' }
const GUID_PATTERN = /^BVBL[A-Z0-9 ]{1,40}$/i

/** `c~BVBL1441!t~BVBL1441HSE  1` — types and IDs only; names are fetched on import. */
export const encodeFavourites = (items: readonly Pick<Bookmark, 'type' | 'id'>[]) =>
  items.map(item => `${TYPE_CODES[item.type]}~${item.id}`).join('!')

export const decodeFavourites = (value: string): Array<Pick<Bookmark, 'type' | 'id'>> => {
  const types = Object.fromEntries(Object.entries(TYPE_CODES).map(([type, code]) => [code, type])) as Record<string, BookmarkType>
  return value.split('!').flatMap((part) => {
    const [code = '', id = ''] = part.split('~')
    const type = types[code]
    return type && GUID_PATTERN.test(id) ? [{ type, id }] : []
  }).slice(0, 50)
}
