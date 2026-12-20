<template>
  <div ref="list">
    <p
      v-if="!matches.length"
      class="card px-4 py-6 text-center text-sm text-muted"
    >
      {{ $t('match.none') }}
    </p>
    <section
      v-for="group in groups"
      :key="group.key"
      class="mb-4"
    >
      <h2
        v-if="group.title"
        class="section-title"
      >
        {{ group.title }}
      </h2>
      <ul
        role="list"
        class="card divide-y divide-line overflow-hidden"
      >
        <li
          v-for="match in group.matches"
          :key="match.id"
          :data-match-id="match.id"
        >
          <MatchRow
            :match="match"
            :perspective="perspective"
            :tag="tagFor?.(match)"
          />
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
import type { MatchSummary } from '#shared/types/vbl'

const props = defineProps<{
  /** Chronological. */
  matches: MatchSummary[]
  perspective?: string
  /** Optional label per match (e.g. "Beker"). */
  tagFor?: (match: MatchSummary) => string | undefined
  /** `status`: played, then upcoming (a team's season). `date`: one block per match day (a poule). */
  groupBy?: 'status' | 'date'
  /**
   * When the list appears, scroll so the most recent played match is at the top
   * (just below the header), with upcoming matches below it.
   */
  autoScroll?: boolean
}>()

const { t } = useI18n()

const groups = computed(() => {
  if (props.groupBy === 'date') {
    const byDate = new Map<string, MatchSummary[]>()
    for (const match of props.matches) {
      const key = match.date ?? ''
      byDate.set(key, [...(byDate.get(key) ?? []), match])
    }
    return [...byDate].map(([date, matches]) => ({ key: date, title: formatShortDate(date), matches }))
  }
  // Unplayed matches in the past (postponed, or no result yet) stay with the played ones.
  const today = todayInBelgium()
  const isUpcoming = (m: MatchSummary) => !m.played && (m.date ?? '') >= today
  const played = props.matches.filter(m => !isUpcoming(m))
  const upcoming = props.matches.filter(isUpcoming)
  return [
    { key: 'played', title: upcoming.length && played.length ? t('match.played') : '', matches: played },
    { key: 'upcoming', title: upcoming.length ? t('match.upcoming') : '', matches: upcoming }
  ].filter(group => group.matches.length)
})

const list = useTemplateRef<HTMLElement>('list')
const wasHistoryNavigation = useState('nav-was-history', () => false)

onMounted(() => {
  if (!props.autoScroll) {
    return
  }
  // Back/forward: the router restores the previous scroll position; keep it.
  if (wasHistoryNavigation.value) {
    return
  }
  const last = props.matches[lastPlayedIndex(props.matches)]
  const row = last ? list.value?.querySelector<HTMLElement>(`[data-match-id="${CSS.escape(last.id)}"]`) : null
  if (!row) {
    window.scrollTo({ top: 0, behavior: 'instant' })
    return
  }
  // Below the app header and, on pages with sticky tabs, below the page header and tab bar.
  const headerHeight = document.querySelector('header')?.offsetHeight ?? 56
  const stickyHeight = document.querySelector<HTMLElement>('[data-sticky-top]')?.offsetHeight ?? 0
  window.scrollTo({ top: row.getBoundingClientRect().top + window.scrollY - headerHeight - stickyHeight - 8, behavior: 'instant' })
})
</script>
