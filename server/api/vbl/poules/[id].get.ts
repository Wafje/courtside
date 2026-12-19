import type { RawPoule } from '../../../utils/vbl-normalize'

/** A poule with its standings. */
export default defineCachedEventHandler(async (event) => {
  const id = getGuidParam(event)
  const raw = await vblGet<RawPoule[]>('pouleByGuid', { pouleguid: id })
  const poule = raw?.[0]
  if (!poule) {
    throw notFound('Poule')
  }
  return normalizePoule(poule)
}, { name: 'vbl-poule', maxAge: 10 * 60, swr: true })
