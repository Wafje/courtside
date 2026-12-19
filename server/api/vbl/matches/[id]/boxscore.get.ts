import type { RawEvents, RawParticipants } from '../../../../utils/vbl-normalize'

/**
 * Box score, team totals, period scores and score flow from the digital score sheet.
 * Cached briefly: the match page polls it every 30 s while a match is live.
 */
export default defineCachedEventHandler(async (event) => {
  const id = getGuidParam(event)
  const [participants, events] = await Promise.all([
    vblPut<RawParticipants>('DwfDeelByWedGuid', { WedGUID: id }),
    vblPut<RawEvents>('DwfVgngByWedGuid', { WedGUID: id })
  ])
  return buildBoxScore(participants, events)
}, vblCache('boxscore', 20))
