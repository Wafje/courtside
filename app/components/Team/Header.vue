<template>
  <div
    class="mb-4 flex items-center gap-3 rounded-md p-3"
    :style="accentStyle(team.colour ?? team.clubColour)"
  >
    <TeamLogo
      :club-id="team.clubId"
      size="lg"
      link
    />
    <div class="min-w-0 flex-1">
      <h1 class="truncate text-lg font-semibold">
        {{ team.shortName }}
      </h1>
      <p class="truncate text-sm">
        <NuxtLink
          :to="clubPath(team.clubId)"
          class="underline-offset-2 hover:underline"
        >
          {{ team.clubName }}
        </NuxtLink>
        · {{ team.category }}
      </p>
      <div
        v-if="form.length"
        class="mt-1 flex items-center gap-1 text-xs"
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
          class="ml-1"
        >{{ streakText }}</span>
      </div>
    </div>
    <FavouriteButton
      class="self-start"
      :item="bookmark"
    />
  </div>
</template>

<script setup lang="ts">
import type { MatchSummary, Team } from '#shared/types/vbl'

const props = defineProps<{ team: Team, matches: MatchSummary[] }>()

const { t } = useI18n()

const bookmark = computed(() => teamBookmark(props.team))

const form = computed(() => recentForm(props.matches, props.team))
const streak = computed(() => currentStreak(form.value.map(entry => entry.result)))
const streakText = computed(() => {
  if (!streak.value) {
    return ''
  }
  return t(`result.streak.${streak.value.result}`, { n: streak.value.length })
})
</script>
