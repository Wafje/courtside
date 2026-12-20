import type { RouteLocationRaw } from 'vue-router'
import type { Bookmark } from '~/composables/useBookmarks'

/** Set the browser tab title (the layout appends the app name). */
export const usePageTitle = (title: MaybeRefOrGetter<string | null | undefined>) => {
  useHead({ title: () => toValue(title) ?? undefined })
}

export interface PageHeader {
  /** Where the page belongs, shown in the header as a link, e.g. the club of a team. */
  context?: { label: string, to: RouteLocationRaw } | null
  /** Shows a star in the header for this item. */
  favourite?: Bookmark | null
}

interface StoredHeader { path: string, header: PageHeader }

/**
 * Fill the header bar of a detail page. The value is tied to the page's route, so a page
 * that sets nothing never shows the previous page's header while the next one loads.
 */
export const usePageHeader = (header: MaybeRefOrGetter<PageHeader>) => {
  const path = useRoute().path
  const state = useState<StoredHeader | null>('page-header', () => null)
  watchEffect(() => {
    state.value = { path, header: toValue(header) }
  })
}

/** The header of the current page (empty when the page set none). */
export const useCurrentPageHeader = () => {
  const route = useRoute()
  const state = useState<StoredHeader | null>('page-header', () => null)
  return computed<PageHeader>(() => (state.value?.path === route.path ? state.value.header : {}))
}
