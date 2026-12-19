<template>
  <div class="mx-auto max-w-2xl">
    <ErrorState
      v-if="matchError"
      @retry="refreshAll"
    />
    <template v-else-if="match">
      <AppBreadcrumbs :items="breadcrumbs" />
      <MatchHeader
        class="py-4"
        :match="match"
        :perspective="perspective"
      />

      <dl class="mb-4 space-y-2 rounded-md bg-white px-4 py-3 text-sm shadow-xs">
        <div class="flex gap-2">
          <dt class="w-20 shrink-0 text-gray-500">
            {{ $t('match.poule') }}
          </dt>
          <dd>
            <NuxtLink
              :to="poulePath(match.poule.id)"
              class="text-yellow-700 hover:underline"
            >
              {{ match.poule.name }}
            </NuxtLink>
          </dd>
        </div>
        <div
          v-if="match.venue"
          class="flex gap-2"
        >
          <dt class="w-20 shrink-0 text-gray-500">
            {{ $t('match.venue') }}
          </dt>
          <dd class="flex min-w-0 flex-1 items-start justify-between gap-2">
            <div class="min-w-0">
              <p>{{ match.venue.name }}</p>
              <p class="text-gray-500">
                {{ match.venue.address }}
              </p>
            </div>
            <button
              type="button"
              class="shrink-0 rounded-md p-1 text-yellow-700 hover:bg-yellow-50"
              :aria-label="$t('match.openInMaps', { place: match.venue.name ?? $t('match.theVenue') })"
              @click="openPlace(match.venue.name, match.venue.address)"
            >
              <MapPinIcon
                class="h-5 w-5"
                aria-hidden="true"
              />
            </button>
          </dd>
        </div>
        <div
          v-if="match.referees.length"
          class="flex gap-2"
        >
          <dt class="w-20 shrink-0 text-gray-500">
            {{ $t('match.referees') }}
          </dt>
          <dd>{{ match.referees.join(', ') }}</dd>
        </div>
      </dl>

      <ErrorState
        v-if="boxScoreError"
        :message="$t('match.scoreSheetError')"
        @retry="refreshBoxScore()"
      />
      <p
        v-else-if="!boxScore?.home.length && !boxScore?.away.length"
        class="py-8 text-center font-thin"
      >
        {{ $t('match.noScoreSheet') }}
      </p>
      <template v-else>
        <h2 class="text-base font-semibold leading-7">
          <TeamLink :team="match.home" />
        </h2>
        <MatchBoxScore :players="boxScore?.home ?? []" />
        <h2 class="mt-4 text-base font-semibold leading-7">
          <TeamLink :team="match.away" />
        </h2>
        <MatchBoxScore :players="boxScore?.away ?? []" />
      </template>
    </template>
  </div>
</template>

<script setup lang="ts">
import { MapPinIcon } from '@heroicons/vue/24/outline'
import type { Team } from '#shared/types/vbl'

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

// Only for the breadcrumbs: not awaited, and a failure just leaves them shorter.
const { data: fromTeam } = useAsyncData(
  () => `vbl-team-${fromTeamId.value ?? 'none'}`,
  () => (fromTeamId.value ? $fetch<Team>(`/api/vbl/teams/${encodeGuid(fromTeamId.value)}`) : Promise.resolve(null))
)

/** Only a team that plays in this match can be the point of view. */
const perspective = computed(() => {
  const id = fromTeamId.value
  return id && match.value && (match.value.home.id === id || match.value.away.id === id) ? id : undefined
})

const { openPlace } = useVenueMaps()
const { t } = useI18n()

const breadcrumbs = computed(() => {
  const here = { label: t('match.title') }
  const team = fromTeam.value
  if (perspective.value && team) {
    return [
      { label: team.clubName, to: clubPath(team.clubId) },
      { label: team.shortName, to: teamPath(team.id) },
      here
    ]
  }
  return match.value ? [{ label: match.value.poule.name, to: poulePath(match.value.poule.id) }, here] : [here]
})

usePageTitle(() => (match.value ? `${match.value.home.name} – ${match.value.away.name}` : null))
</script>
