<template>
  <article class="card overflow-hidden">
    <div class="flex items-start justify-between gap-3 border-b border-line px-3.5 pt-3.5 pb-3">
      <div class="flex min-w-0 flex-col gap-2">
        <NuxtLink
          :to="teamPath(team.id)"
          class="line-clamp-2 font-display text-2xl leading-none font-bold"
        >
          {{ team.name }}
        </NuxtLink>
        <TeamForm
          v-if="details && matches"
          :team="details"
          :matches="matches"
        />
        <span
          v-else-if="team.detail"
          class="text-xs text-muted"
        >{{ team.detail }}</span>
      </div>
      <TeamRank
        v-if="standing"
        :standing="standing"
        :to="details?.poules[0] ? poulePath(details.poules[0].id) : undefined"
      />
    </div>
    <p
      v-if="matches === null"
      class="px-3.5 py-3 text-sm text-muted"
    >
      {{ $t('common.loadError') }}
    </p>
    <div
      v-else-if="matches"
      class="divide-y divide-line"
    >
      <MatchBrief
        v-if="last"
        :match="last"
        :perspective="team.id"
        :label="$t('match.last')"
        :tag="tagFor(last)"
      />
      <MatchBrief
        v-if="next"
        :match="next"
        :perspective="team.id"
        :label="$t(next.date === todayInBelgium() ? 'match.today' : next.date === tomorrowInBelgium() ? 'match.tomorrow' : 'match.next')"
        :tag="tagFor(next)"
      />
    </div>
    <div
      v-else
      class="h-[57px] animate-pulse bg-neutral/50"
    />
  </article>
</template>

<script setup lang="ts">
import type { MatchSummary } from '#shared/types/vbl'
import type { Bookmark } from '~/composables/useBookmarks'

const props = defineProps<{
  team: Bookmark
  /** `undefined` while loading, `null` when loading failed. */
  matches: MatchSummary[] | null | undefined
}>()

const { t } = useI18n()

// The team's poules (from its club, usually cached) give the league position and the cup/friendly labels.
const { data: details } = useTeam(() => props.team.id)
const { data: league } = usePoule(() => details.value?.poules[0]?.id)

const standing = computed(() => {
  const row = standingOf(league.value?.standings, props.team.id)
  return row && row.rank && row.played > 0 ? { ...row, rank: row.rank } : null
})

const tagFor = (match: MatchSummary) => {
  if (!details.value) {
    return undefined
  }
  const competition = competitionOf(match, details.value)
  return competition === 'league' ? undefined : t(`competition.${competition}`)
}

const last = computed(() => props.matches?.[lastPlayedIndex(props.matches)] ?? null)
// The first unplayed match from today on: a match later today is the next one, and is
// labelled "Vandaag". Unplayed matches in the past (postponed, no result yet) are not "next".
const next = computed(() => {
  const today = todayInBelgium()
  return props.matches?.find(m => !m.played && (m.date ?? '') >= today) ?? null
})
</script>
