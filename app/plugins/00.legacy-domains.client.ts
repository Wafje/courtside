/**
 * Visitors on a former club domain (kba.nead.be, scaldis.nead.be) go to the app's own address,
 * on the same page, with `?preset=<club>` so the club's team is added to their favourites.
 * Runs first, before anything else loads.
 */
export default defineNuxtPlugin({
  name: 'legacy-domains',
  enforce: 'pre',
  setup() {
    const preset = LEGACY_DOMAINS[window.location.hostname]
    if (!preset) {
      return
    }
    const url = new URL(window.location.pathname + window.location.search + window.location.hash, CANONICAL_ORIGIN)
    url.searchParams.set('preset', preset)
    window.location.replace(url)
  },
})
