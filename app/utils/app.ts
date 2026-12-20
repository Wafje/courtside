/** Shown in the header and browser tab (and in `nuxt.config.ts` for the PWA manifest). */
export const APP_NAME = 'Courtside'

/** Accent colour of the app itself (loading bar); the same orange as `--c-accent-fill` in main.css. */
export const APP_COLOUR = '#EA580C'

/** The app's own address. Old club domains redirect here. */
export const CANONICAL_ORIGIN = 'https://courtside.nead.be'

/**
 * Domains of the former club apps (KBA and Scaldis). They point to this app, which sends
 * visitors on to `CANONICAL_ORIGIN` with `?preset=<club>`, so everyone shares one address
 * (favourites are stored per address).
 */
export const LEGACY_DOMAINS: Record<string, ClubPreset> = {
  'kba.nead.be': 'kba',
  'scaldis.nead.be': 'scaldis',
}

/** Teams added to the favourites for visitors who arrive via a former club app (once per device). */
export const CLUB_PRESETS = {
  kba: { teamId: 'BVBL1441HSE  1', name: 'Koninklijke Basket Avelgem HSE A', clubId: 'BVBL1441', detail: 'Heren Senioren' },
  scaldis: { teamId: 'BVBL1413HSE  1', name: 'Basket Scaldis Otegem HSE A', clubId: 'BVBL1413', detail: 'Heren Senioren' },
} as const

export type ClubPreset = keyof typeof CLUB_PRESETS

export const isClubPreset = (value: unknown): value is ClubPreset =>
  typeof value === 'string' && Object.hasOwn(CLUB_PRESETS, value)
