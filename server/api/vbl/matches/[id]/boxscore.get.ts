import type { RawEvents, RawParticipants } from '../../../../utils/vbl-normalize'

/** Per-player points, fouls and three-pointers, from the digital score sheet. */
export default defineCachedEventHandler(async (event) => {
  const id = getGuidParam(event)
  const [participants, events] = await Promise.all([
    vblPut<RawParticipants>('DwfDeelByWedGuid', { WedGUID: id }),
    vblPut<RawEvents>('DwfVgngByWedGuid', { WedGUID: id })
  ])
  return buildBoxScore(participants, events)
}, { name: 'vbl-boxscore', maxAge: 60, swr: true })
