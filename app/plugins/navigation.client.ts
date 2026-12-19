/**
 * Remembers whether the current navigation came from the browser's back/forward buttons,
 * so pages can keep the restored scroll position instead of auto-scrolling.
 *
 * The flag is set before the router scrolls (`afterEach` runs first) and cleared once
 * the page has loaded, so a list that appears later (e.g. on a tab switch) still auto-scrolls.
 */
export default defineNuxtPlugin((nuxtApp) => {
  const router = useRouter()
  const wasHistoryNavigation = useState('nav-was-history', () => false)
  let popstate = false
  window.addEventListener('popstate', () => {
    popstate = true
  })
  router.afterEach(() => {
    wasHistoryNavigation.value = popstate
    popstate = false
  })
  nuxtApp.hook('page:loading:end', () => {
    // After the router has restored the saved position (it waits one frame too).
    requestAnimationFrame(() => requestAnimationFrame(() => {
      wasHistoryNavigation.value = false
    }))
  })
})
