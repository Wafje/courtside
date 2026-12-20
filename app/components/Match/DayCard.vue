<template>
  <NuxtLink
    :to="matchPath(match.id, perspective)"
    class="no-highlights card flex overflow-hidden hover:brightness-[.98]"
  >
    <div class="flex w-[76px] shrink-0 flex-col items-center justify-center bg-soft py-3 text-soft-ink">
      <span
        v-if="live"
        class="rounded-full bg-live px-2 py-0.5 text-[11px] font-bold tracking-wide text-card uppercase"
      >{{ $t('match.live') }}</span>
      <span
        v-else
        class="font-display text-[28px] leading-none font-bold tabular-nums"
      >{{ match.played ? formatScore(match) : (match.time ?? '') }}</span>
      <span class="mt-1 text-xs font-semibold">{{ $t(isHomeTeam(match, perspective) ? 'match.home' : 'match.away') }}</span>
    </div>
    <div class="flex min-w-0 flex-col gap-0.5 px-3.5 py-3">
      <span class="truncate text-[15px] font-bold">{{ own.name }}</span>
      <span class="truncate text-sm text-muted">{{ $t('match.vs') }} {{ opponentOf(match, perspective).name }}</span>
      <span class="truncate text-xs text-muted">{{ match.poule.name }}</span>
    </div>
  </NuxtLink>
</template>

<script setup lang="ts">
import type { MatchSummary } from '#shared/types/vbl'

/** A match of today or tomorrow, seen from a favourite team, with a large time (or score) column. */
const props = defineProps<{ match: MatchSummary, perspective: string }>()

const own = computed(() => (isHomeTeam(props.match, props.perspective) ? props.match.home : props.match.away))
const live = computed(() => isLive(props.match))
</script>
