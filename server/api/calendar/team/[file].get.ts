import type { Venue } from '#shared/types/vbl'
import type { RawOrg, RawTeamMatch } from '../../../utils/vbl-normalize'

/**
 * All matches of a team as an iCalendar feed: `/api/calendar/team/<team id>.ics`.
 * Subscribing (webcal://) keeps the calendar in sync with reschedules.
 */
export default defineCachedEventHandler(async (event) => {
  const file = getRouterParam(event, 'file', { decode: true }) ?? ''
  const id = file.replace(/\.ics$/i, '')
  if (!file.toLowerCase().endsWith('.ics') || !/^BVBL[A-Z0-9 ]{1,40}$/i.test(id)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid team' })
  }

  const clubId = clubIdFromGuid(id)
  const [orgs, rawMatches] = await Promise.all([
    clubId ? vblGet<RawOrg[]>('OrgDetailByGuid', { issguid: clubId }) : null,
    vblGet<RawTeamMatch[]>('TeamMatchesByGuid', { teamguid: id })
  ])
  const club = orgs?.[0]
  const team = club?.teams?.find(t => t.guid === id)
  if (!club || !team) {
    throw notFound('Team')
  }
  const matches = (rawMatches ?? [])
    .map(normalizeTeamMatch)
    .filter(m => m.timestamp !== null)
    .sort((a, b) => a.timestamp! - b.timestamp!)

  // Venue addresses: the schedule only has the venue's ID and name; the home club lists its venues.
  const homeClubs = [...new Set(matches.map(m => m.home.clubId).filter((c): c is string => Boolean(c)))]
  const venues = new Map<string, Venue>()
  await Promise.all(homeClubs.map(async (homeClubId) => {
    const org = homeClubId === club.guid ? club : (await vblGet<RawOrg[]>('OrgDetailByGuid', { issguid: homeClubId }).catch(() => null))?.[0]
    for (const venue of (org?.accomms ?? []).map(normalizeVenue)) {
      if (venue.id) venues.set(venue.id, venue)
    }
  }))

  // From the request headers: the cached handler's own URL has no port, and on Vercel the
  // forwarded headers carry the public domain.
  const origin = `${getRequestProtocol(event, { xForwardedProto: true })}://${getRequestHost(event, { xForwardedHost: true })}`
  const calendar = buildCalendar({
    name: team.naam,
    description: `Wedstrijden van ${team.naam} (Courtside, gegevens van Basketbal Vlaanderen)`,
    events: matches.map((match) => {
      const venue = match.venueId ? venues.get(match.venueId) : undefined
      const score = match.score ? ` (${match.score.home}-${match.score.away})` : ''
      return {
        uid: `${match.id}@courtside`,
        start: new Date(match.timestamp!),
        durationMinutes: 120,
        summary: `${match.home.name} – ${match.away.name}${score}`,
        location: [venue?.name ?? match.venueName, venue?.address].filter(Boolean).join(', ') || null,
        description: match.poule.name || null,
        url: `${origin}/match/${encodeURIComponent(match.id)}`,
      }
    }),
  })

  setResponseHeaders(event, {
    'content-type': 'text/calendar; charset=utf-8',
    'content-disposition': `inline; filename="${encodeURIComponent(id.replace(/\s+/g, '-'))}.ics"`,
  })
  return calendar
}, {
  ...vblCache('calendar', 60 * 60),
  // The cached handler only sees these request headers; the feed's links need the public host.
  varies: ['host', 'x-forwarded-host', 'x-forwarded-proto'],
})
