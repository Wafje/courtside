/**
 * `?preset=kba` or `?preset=scaldis` (set by the redirect from the former club domains) adds that
 * club's HSE A to the favourites, once per device: if the visitor removes it later, it stays removed.
 * The parameter is then dropped from the address.
 */
const APPLIED_KEY = 'courtside:presets-applied'

const appliedPresets = (): string[] => {
  try {
    const value = JSON.parse(localStorage.getItem(APPLIED_KEY) ?? '[]')
    return Array.isArray(value) ? value : []
  }
  catch {
    return []
  }
}

export default defineNuxtPlugin((nuxtApp) => {
  const preset = new URL(window.location.href).searchParams.get('preset')
  if (!preset) {
    return
  }

  if (isClubPreset(preset) && !appliedPresets().includes(preset)) {
    const { teamId, name, clubId, detail } = CLUB_PRESETS[preset]
    useFavourites().addAll([{ type: 'team', id: teamId, name, clubId, detail }])
    localStorage.setItem(APPLIED_KEY, JSON.stringify([...appliedPresets(), preset]))
  }

  nuxtApp.hook('app:mounted', () => {
    const router = useRouter()
    const query = { ...router.currentRoute.value.query }
    delete query.preset
    router.replace({ query })
  })
})
