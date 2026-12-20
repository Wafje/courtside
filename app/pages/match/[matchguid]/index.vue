<template>
  <div>
    <ErrorState
      v-if="matchError"
      @retry="refreshAll"
    />
    <template v-else-if="match">
      <MatchHero
        :match="shownMatch ?? match"
        :perspective="perspective"
        :live="live"
      />
      <p
        v-if="live"
        class="mt-2 text-center text-xs text-muted"
      >
        {{ $t('match.liveHint') }}
      </p>

      <ErrorState
        v-if="boxScoreError"
        class="mt-3"
        :message="$t('match.scoreSheetError')"
        @retry="refreshBoxScore()"
      />
      <AppTabs
        v-else-if="hasSheet && boxScore"
        class="mt-3"
        :tabs="[$t('match.flowTab'), $t('match.boxScoreTab'), $t('match.infoTab')]"
      >
        <template #tab-0>
          <div
            v-if="boxScore.flow.length"
            class="space-y-3"
          >
            <MatchPeriodScores
              :periods="boxScore.periods"
              :names="names"
            />
            <section class="card px-4 py-3">
              <h2 class="mb-2 text-[13px] font-semibold text-muted">
                {{ $t('sheet.flow') }}
              </h2>
              <MatchScoreFlow
                :flow="boxScore.flow"
                :periods="boxScore.periods"
                :names="names"
                :finished="match.played"
              />
            </section>
            <MatchTopScorers
              :home="boxScore.home"
              :away="boxScore.away"
              :names="names"
            />
            <MatchTeamTotals
              :home="boxScore.home.totals"
              :away="boxScore.away.totals"
              :names="names"
            />
          </div>
          <p
            v-else
            class="card px-4 py-6 text-center text-sm text-muted"
          >
            {{ $t('match.noScoreSheet') }}
          </p>
        </template>
        <template #tab-1>
          <div
            class="mb-3 flex gap-1.5"
            role="group"
            :aria-label="$t('sheet.team')"
          >
            <AppChip
              v-for="side in (['home', 'away'] as const)"
              :key="side"
              class="min-w-0 flex-1 justify-center"
              :active="boxSide === side"
              @click="boxSide = side"
            >
              <span class="truncate">{{ match[side].name }}</span>
            </AppChip>
          </div>
          <MatchBoxScore :team="boxScore[boxSide]" />
          <p class="mt-2 px-1 text-xs text-muted">
            {{ $t('sheet.starters') }}
          </p>
          <p
            v-if="[...boxScore.home.players, ...boxScore.away.players].some(p => p.minutes !== null)"
            class="mt-1 px-1 text-xs text-muted"
          >
            {{ $t('sheet.minutesNote') }}
          </p>
        </template>
        <template #tab-2>
          <MatchInfo :match="match" />
        </template>
      </AppTabs>
      <template v-else>
        <MatchInfo
          class="mt-3"
          :match="match"
        />
        <p class="mt-3 px-1 text-center text-xs text-muted">
          {{ $t('match.noScoreSheet') }}
        </p>
      </template>
    </template>
  </div>
</template>

<script setup lang="ts">
import { useDocumentVisibility, useIntervalFn } from '@vueuse/core'

const route = useRoute()
const matchId = computed(() => String(route.params.matchguid))
/** The team whose page led here (`?from=`): the match is shown from its point of view. */
const fromTeamId = computed(() => (typeof route.query.from === 'string' ? route.query.from : null))

// Both requests start before either is awaited.
const [
  { data: match, error: matchError, refresh: refreshMatch },
  { data: boxScore, error: boxScoreError, refresh: refreshBoxScore }
] = await Promise.all([useMatch(matchId), useBoxScore(matchId)])

const refreshAll = () => Promise.all([refreshMatch(), refreshBoxScore()])

// --- Live mode: refresh every 30 s while the match is being played ---
const LIVE_REFRESH_MS = 30_000
// The clock decides when a match becomes (and stops being) live.
const now = ref(Date.now())
useIntervalFn(() => {
  now.value = Date.now()
}, LIVE_REFRESH_MS)
const live = computed(() => Boolean(match.value && isLive(match.value, now.value)))
const visibility = useDocumentVisibility()
const { pause, resume } = useIntervalFn(refreshAll, LIVE_REFRESH_MS, { immediate: false })
watch([live, visibility], ([isLiveNow, visible]) => {
  if (isLiveNow && visible === 'visible') {
    resume()
  }
  else {
    pause()
  }
}, { immediate: true })
// Back in a background tab: catch up at once.
watch(visibility, (visible) => {
  if (visible === 'visible' && live.value) {
    refreshAll()
  }
})

/** While live, VBL has no score on the match yet: take it from the score sheet. */
const shownMatch = computed(() => {
  const last = boxScore.value?.flow.at(-1)
  return match.value && live.value && last && !match.value.score
    ? { ...match.value, score: { home: last.home, away: last.away } }
    : null
})

const names = computed(() => ({ home: match.value?.home.name ?? '', away: match.value?.away.name ?? '' }))

// Only for the header: not awaited, and a failure just shows the poule instead.
const { data: fromTeam } = useAsyncData(
  () => `vbl-team-${fromTeamId.value ?? 'none'}`,
  () => (fromTeamId.value ? vbl.team(fromTeamId.value) : Promise.resolve(null))
)

/** Only a team that plays in this match can be the point of view. */
const perspective = computed(() => {
  const id = fromTeamId.value
  return id && match.value && (match.value.home.id === id || match.value.away.id === id) ? id : undefined
})

const hasSheet = computed(() => Boolean(boxScore.value && (boxScore.value.home.players.length || boxScore.value.away.players.length)))

/** Box score tab: the team the match was opened from first, else the home team. */
const boxSide = ref<'home' | 'away'>('home')
watchEffect(() => {
  if (perspective.value && match.value?.away.id === perspective.value) {
    boxSide.value = 'away'
  }
})

// The header links back to the team the match was opened from, or else to the poule.
usePageHeader(() => {
  const team = fromTeam.value
  if (perspective.value && team) {
    return { context: { label: team.name, to: teamPath(team.id) } }
  }
  return match.value ? { context: { label: match.value.poule.name, to: poulePath(match.value.poule.id) } } : {}
})

usePageTitle(() => (match.value ? `${match.value.home.name} – ${match.value.away.name}` : null))
</script>
