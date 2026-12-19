import type { Match } from '#shared/types/vbl'

/**
 * Open a match venue in the platform's maps app: geo: on Android, Apple Maps on Safari,
 * Google Maps elsewhere. Call in setup; the returned function can be used in click handlers.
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

  return async (matchId: string) => {
    const match = await $fetch<Match>(`/api/vbl/matches/${encodeGuid(matchId)}`)
    const query = [match.venue?.name, match.venue?.address].filter(Boolean).join(' ')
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
}
