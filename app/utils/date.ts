const matchDateFormat = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

/**
 * Format a match date (`YYYY-MM-DD`) and start time (`HH:MM`), both Belgian local time,
 * e.g. "Sun 13 Dec, 15:00". Returns an empty string when the date is missing or malformed.
 */
export const formatMatchDate = (date?: string | null, time?: string | null): string => {
  const [year, month, day] = (date ?? '').split('-').map(Number)
  if (!year || !month || !day) {
    return ''
  }

  const [hours, minutes] = (time ?? '').split(':').map(Number)
  return matchDateFormat.format(new Date(year, month - 1, day, hours || 0, minutes || 0))
}
