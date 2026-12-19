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
}, vblCache('poule', 10 * 60))
