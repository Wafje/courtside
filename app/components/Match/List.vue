<template>
  <ul
    ref="list"
    role="list"
    class="divide-y divide-gray-100"
  >
    <li
      v-for="match in matches"
      :key="match.id"
      :data-match-id="match.id"
    >
      <MatchCard
        :match="match"
        :perspective="perspective"
        :tag="tagFor?.(match)"
      />
    </li>
  </ul>
  <p
    v-if="!matches.length"
    class="py-8 text-center font-thin"
  >
    {{ $t('match.none') }}
  </p>
</template>

<script setup lang="ts">
import type { MatchSummary } from '#shared/types/vbl'

const props = defineProps<{
  /** Chronological. */
  matches: MatchSummary[]
  perspective?: string
  /** Optional label per match (e.g. "Cup"). */
  tagFor?: (match: MatchSummary) => string | undefined
  /**
   * When the list appears, scroll so the most recent played match is at the top
   * (just below the fixed header), with upcoming matches below it.
   */
  autoScroll?: boolean
}>()

const list = useTemplateRef<HTMLUListElement>('list')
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
  const headerHeight = document.querySelector('header')?.offsetHeight ?? 64
  window.scrollTo({ top: row.getBoundingClientRect().top + window.scrollY - headerHeight, behavior: 'instant' })
})
</script>
