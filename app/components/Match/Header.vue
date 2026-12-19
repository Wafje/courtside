<template>
  <div class="flex flex-col items-center">
    <div class="font-thin">
      {{ formatMatchDate(match.date, match.time) }}
      <template v-if="side">
        · {{ side }}
      </template>
      <span
        v-if="tag"
        class="ml-1 rounded bg-gray-200 px-1.5 py-0.5 text-xs font-medium text-gray-700"
      >{{ tag }}</span>
      <span
        v-if="live"
        class="ml-1 rounded bg-red-600 px-1.5 py-0.5 text-xs font-semibold uppercase text-white"
      >{{ $t('match.live') }}</span>
    </div>
    <div class="py-1 flex flex-row justify-between w-full">
      <div class="flex-1 flex items-center justify-start">
        <TeamLogo
          :club-id="match.home.clubId"
          link
        />
        <TeamLink
          :team="match.home"
          :class="['px-2 text-xs', nameWeight(match.home.id)]"
        />
      </div>
      <div class="px-1 shrink flex items-center gap-x-1.5 font-semibold">
        <ResultBadge
          v-if="result"
          :result="result"
        />
        <NuxtLink
          v-if="link"
          :to="matchPath(match.id, perspective)"
          :class="badge"
        >
          {{ score || $t('match.vs') }}
        </NuxtLink>
        <span
          v-else-if="score"
          :class="['no-highlights', badge]"
        >
          {{ score }}
        </span>
      </div>
      <div class="flex-1 flex items-center justify-end text-right">
        <TeamLink
          :team="match.away"
          :class="['px-2 text-xs', nameWeight(match.away.id)]"
        />
        <TeamLogo
          :club-id="match.away.clubId"
          link
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { MatchSummary } from '#shared/types/vbl'

const props = defineProps<{
  match: MatchSummary
  /** Make the score (or "vs") a link to the match page. */
  link?: boolean
  /** Team id to show the match from: win/loss, home/away, opponent emphasised. */
  perspective?: string
  /** Small label after the date, e.g. "Cup". */
  tag?: string
}>()

const { t } = useI18n()

const score = computed(() => formatScore(props.match))
// Checked when rendered; the match page re-renders on each live refresh.
const live = computed(() => isLive(props.match))
const result = computed(() => (props.perspective ? resultFor(props.match, props.perspective) : null))
const side = computed(() => {
  if (!props.perspective) {
    return null
  }
  return t(isHomeTeam(props.match, props.perspective) ? 'match.home' : 'match.away')
})
// From a team's point of view the opponent stands out; otherwise both names look the same.
const nameWeight = (teamId: string) =>
  props.perspective && teamId !== props.perspective ? 'font-medium' : 'font-thin'

const badge = 'inline-flex items-center gap-x-1.5 rounded-md bg-white text-yellow-700 shadow-sm px-3 py-2 text-base font-semibold hover:bg-yellow-50'
</script>
