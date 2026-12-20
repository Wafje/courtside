<template>
  <section class="card px-4 py-3">
    <h2 class="mb-2 text-[13px] font-semibold text-muted">
      {{ $t('sheet.topScorers') }}
    </h2>
    <div class="grid grid-cols-2 gap-x-[18px] gap-y-1.5 text-[13px]">
      <div
        v-for="side in (['home', 'away'] as const)"
        :key="side"
        class="flex min-w-0 flex-col gap-1.5"
      >
        <span class="truncate text-[11px] font-semibold text-muted">{{ names[side] }}</span>
        <span
          v-for="player in top(side)"
          :key="player.id"
          class="flex justify-between gap-2"
        >
          <span class="truncate">{{ player.name }}</span>
          <b class="tabular-nums">{{ player.points }}</b>
        </span>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { TeamSheet } from '#shared/types/vbl'

const props = defineProps<{
  home: TeamSheet
  away: TeamSheet
  names: { home: string, away: string }
}>()

/** The three highest scorers of a team (who scored at all). */
const top = (side: 'home' | 'away') =>
  props[side].players.filter(p => p.points > 0).toSorted((a, b) => b.points - a.points).slice(0, 3)
</script>
