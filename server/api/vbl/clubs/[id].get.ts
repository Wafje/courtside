import type { RawOrg } from '../../../utils/vbl-normalize'

/** A club with its teams. */
export default defineCachedEventHandler(async (event) => {
  const id = getGuidParam(event)
  const raw = await vblGet<RawOrg[]>('OrgDetailByGuid', { issguid: id })
  const club = raw?.[0]
  if (!club) {
    throw notFound('Club')
  }
  return normalizeClub(club)
}, { name: 'vbl-club', maxAge: 60 * 60, swr: true })
