import type { Team } from '#shared/types/vbl'
import type { RawOrg } from '../../../utils/vbl-normalize'

/**
 * A team with its poules. `TeamDetailByGuid` no longer returns data, so the team is
 * looked up in its club's details.
 */
export default defineCachedEventHandler(async (event): Promise<Team> => {
  const id = getGuidParam(event)
  const clubId = clubIdFromGuid(id)
  const raw = clubId ? await vblGet<RawOrg[]>('OrgDetailByGuid', { issguid: clubId }) : null
  const club = raw?.[0]
  const team = club?.teams?.find(t => t.guid === id)
  if (!club || !team) {
    throw notFound('Team')
  }
  const { colour: clubColour } = normalizeClub({ ...club, teams: [] })
  return { ...normalizeClubTeam(team, club.naam), clubId: club.guid, clubName: club.naam, clubColour }
}, vblCache('team', 60 * 60))
