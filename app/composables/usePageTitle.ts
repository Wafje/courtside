/**
 * Set the page title: in the browser tab (with the app name appended by the layout)
 * and in the header bar. Without a title, both show the app name.
 */
export const usePageTitle = (title: MaybeRefOrGetter<string | null | undefined>) => {
  const headerTitle = useState<string | null>('page-title', () => null)
  watchEffect(() => {
    headerTitle.value = toValue(title) ?? null
  })
  useHead({ title: () => toValue(title) ?? undefined })
}

/** The current page title for the header bar (`null` on pages without one). */
export const useHeaderTitle = () => useState<string | null>('page-title', () => null)
