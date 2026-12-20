<template>
  <component
    :is="to ? NuxtLink : 'div'"
    :to="to"
    class="shrink-0 text-right"
  >
    <div class="font-display text-[38px] leading-[.95] font-bold text-accent">
      {{ standing.rank }}<span class="text-xl">{{ $t('standings.rankSuffix') }}</span>
    </div>
    <div class="text-xs whitespace-nowrap text-muted">
      {{ $t('standings.summary', { points: standing.points, won: standing.won, lost: standing.lost }) }}
    </div>
  </component>
</template>

<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'
import type { Standing } from '#shared/types/vbl'

const NuxtLink = resolveComponent('NuxtLink')

/** Position in the league, large: "1e", with "35 pt · 11–2" below. */
defineProps<{ standing: Standing & { rank: number }, to?: RouteLocationRaw }>()
</script>
