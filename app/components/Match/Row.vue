<template>
  <NuxtLink
    :to="matchPath(match.id, perspective)"
    class="no-highlights flex items-center gap-3 px-3.5 py-2.5 hover:bg-neutral/60"
  >
    <div class="w-10 shrink-0 text-center leading-tight">
      <div class="text-[11px] text-muted">
        {{ formatWeekday(match.date) }}
      </div>
      <div class="font-display text-xl font-bold">
        {{ formatDayMonth(match.date) }}
      </div>
    </div>

    <template v-if="perspective && opponent">
      <ResultBadge
        v-if="result"
        :result="result"
        size="md"
      />
      <div class="min-w-0 flex-1">
        <div class="truncate text-sm font-semibold">
          {{ opponent.name }}
        </div>
        <div class="truncate text-xs text-muted">
          {{ $t(isHomeTeam(match, perspective) ? 'match.home' : 'match.away') }}<template v-if="tag">
            · {{ tag }}
          </template>
        </div>
      </div>
    </template>
    <div
      v-else
      class="min-w-0 flex-1 text-sm leading-snug"
    >
      <div
        v-for="side in (['home', 'away'] as const)"
        :key="side"
        class="truncate"
        :class="nameClass(side)"
      >
        {{ match[side].name }}
      </div>
    </div>

    <MatchStatus
      :match="match"
      :stacked="!perspective"
    />
  </NuxtLink>
</template>

<script setup lang="ts">
import type { MatchSummary } from '#shared/types/vbl'

const props = defineProps<{
  match: MatchSummary
  /** Team id to show the match from: result badge, opponent, home or away. */
  perspective?: string
  /** Small label, e.g. "Beker". */
  tag?: string
}>()

const result = computed(() => (props.perspective ? resultFor(props.match, props.perspective) : null))
const opponent = computed(() => (props.perspective ? opponentOf(props.match, props.perspective) : null))

const nameClass = (side: 'home' | 'away') => {
  const winner = winnerOf(props.match)
  if (!winner) {
    return 'font-semibold'
  }
  return winner === side ? 'font-semibold' : 'text-muted'
}
</script>
