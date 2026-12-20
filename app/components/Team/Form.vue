<template>
  <div
    v-if="form.length"
    class="flex items-center gap-1"
  >
    <NuxtLink
      v-for="entry in form"
      :key="entry.match.id"
      :to="matchPath(entry.match.id, team.id)"
      :title="`${entry.match.home.name} ${formatScore(entry.match)} ${entry.match.away.name}`"
    >
      <ResultBadge :result="entry.result" />
    </NuxtLink>
    <span
      v-if="streak && streak.length > 1"
      class="ml-1.5 text-xs text-muted"
    >{{ $t(`result.streak.${streak.result}`, { n: streak.length }) }}</span>
  </div>
</template>

<script setup lang="ts">
import type { ClubTeam, MatchSummary } from '#shared/types/vbl'

/** The last five official results as badges, and the current streak. */
const props = defineProps<{ team: Pick<ClubTeam, 'id' | 'poules'>, matches: MatchSummary[] }>()

const form = computed(() => recentForm(props.matches, props.team))
const streak = computed(() => currentStreak(form.value.map(entry => entry.result)))
</script>
