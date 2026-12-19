import type { Match } from '#shared/types/vbl'

/**
 * Open places in the platform's maps app: geo: on Android, Apple Maps on Safari,
 * Google Maps elsewhere. Call in setup; the returned functions work in click handlers.
 */
export const useVenueMaps = () => {
  const { isAndroid, isSafari } = useDevice()

  const mapsUrl = (query: string) => {
    const q = encodeURIComponent(query)
    if (isAndroid) {
      return `geo:0,0?q=${q}`
    }
    return isSafari ? `https://maps.apple.com/?q=${q}` : `https://maps.google.com/?q=${q}`
  }

  /** Open a place, e.g. "Sporthal Ter Muncken Doorniksesteenweg 226 8580 Avelgem". */
  const openPlace = (...parts: Array<string | null | undefined>) => {
    const query = parts.filter(Boolean).join(' ')
    if (!query) {
      return
    }
    if (isSafari) {
      window.location.assign(mapsUrl(query))
    }
    else {
      window.open(mapsUrl(query))
    }
  }

  /** Open the venue of a match (the match list only knows the venue name, so this fetches the address). */
  const openMatchVenue = async (matchId: string) => {
    const match = await $fetch<Match>(`/api/vbl/matches/${encodeGuid(matchId)}`)
    openPlace(match.venue?.name, match.venue?.address)
  }

  return { openPlace, openMatchVenue }
}
