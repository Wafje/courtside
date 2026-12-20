const matchDateFormat = new Intl.DateTimeFormat('nl-BE', {
  weekday: 'short',
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

/**
 * Format a match date (`YYYY-MM-DD`) and start time (`HH:MM`), both Belgian local time,
 * e.g. "zo 13 dec. 15:00". Returns an empty string when the date is missing or malformed.
 */
export const formatMatchDate = (date?: string | null, time?: string | null): string => {
  const [year, month, day] = (date ?? '').split('-').map(Number)
  if (!year || !month || !day) {
    return ''
  }

  const [hours, minutes] = (time ?? '').split(':').map(Number)
  return matchDateFormat.format(new Date(year, month - 1, day, hours || 0, minutes || 0))
}

const belgianDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Brussels', year: 'numeric', month: '2-digit', day: '2-digit' })

/** Today's date in Belgium, `YYYY-MM-DD` (the format of `MatchSummary.date`). */
export const todayInBelgium = (now = new Date()) => belgianDate.format(now)

/** A `YYYY-MM-DD` date as a local Date at noon (safe from DST edges), or `null`. */
const parseDate = (date?: string | null) => {
  const [year, month, day] = (date ?? '').split('-').map(Number)
  return year && month && day ? new Date(year, month - 1, day, 12) : null
}

const weekdayFormat = new Intl.DateTimeFormat('nl-BE', { weekday: 'short' })
const shortDateFormat = new Intl.DateTimeFormat('nl-BE', { weekday: 'short', day: 'numeric', month: 'short' })

/** "za" */
export const formatWeekday = (date?: string | null) => {
  const d = parseDate(date)
  return d ? weekdayFormat.format(d).replace('.', '') : ''
}

/** "19/12" */
export const formatDayMonth = (date?: string | null) => {
  const d = parseDate(date)
  return d ? `${d.getDate()}/${d.getMonth() + 1}` : ''
}

/** "za 19 dec" */
export const formatShortDate = (date?: string | null) => {
  const d = parseDate(date)
  return d ? shortDateFormat.format(d).replace(/\./g, '') : ''
}

/** A `YYYY-MM-DD` date plus `days` (calendar days, so no daylight saving surprises). */
export const addDays = (date: string, days: number) => {
  const [year, month, day] = date.split('-').map(Number)
  return new Date(Date.UTC(year!, month! - 1, day! + days)).toISOString().slice(0, 10)
}

/** Tomorrow's date in Belgium, `YYYY-MM-DD`. */
export const tomorrowInBelgium = (now = new Date()) => addDays(todayInBelgium(now), 1)
