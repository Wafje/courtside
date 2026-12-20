<template>
  <span
    v-if="live"
    class="shrink-0 rounded-full bg-live px-2 py-0.5 text-[11px] font-bold tracking-wide text-card uppercase"
  >{{ $t('match.live') }}</span>
  <span
    v-else-if="match.score && stacked"
    class="flex shrink-0 flex-col items-end font-display text-lg leading-snug font-bold tabular-nums"
  >
    <span :class="winner === 'away' ? 'text-faint' : ''">{{ match.score.home }}</span>
    <span :class="winner === 'home' ? 'text-faint' : ''">{{ match.score.away }}</span>
  </span>
  <span
    v-else-if="match.played"
    class="shrink-0 font-display text-[22px] font-bold tabular-nums"
  >{{ formatScore(match) }}</span>
  <span
    v-else
    class="shrink-0 font-display text-xl font-semibold tabular-nums"
  >{{ match.time ?? '' }}</span>
</template>

<script setup lang="ts">
import type { MatchSummary } from '#shared/types/vbl'

const props = defineProps<{
  match: MatchSummary
  /** Home score above away score (for rows with both team names stacked). */
  stacked?: boolean
}>()

// Checked when rendered; pages with live data re-render on each refresh.
const live = computed(() => isLive(props.match))
const winner = computed(() => winnerOf(props.match))
</script>
