<template>
  <div class="space-y-6">
    <template v-if="startEmpty">
      <AppSearch />
      <section
        v-if="!favourites.length && !recent.length"
        class="card px-4 py-3.5 text-sm"
      >
        <h2 class="mb-2 font-semibold">
          {{ $t('home.howToTitle') }}
        </h2>
        <ol class="list-decimal space-y-1 pl-5 text-muted">
          <li>{{ $t('home.howTo1') }}</li>
          <li>{{ $t('home.howTo2') }}</li>
          <li>{{ $t('home.howTo3') }}</li>
        </ol>
      </section>
    </template>
    <section
      v-for="day in days"
      :key="day.key"
    >
      <h2 class="section-title">
        {{ $t(`match.${day.key}`) }}
      </h2>
      <div class="space-y-2">
        <MatchDayCard
          v-for="{ match, perspective } in day.matches"
          :key="match.id"
          :match="match"
          :perspective="perspective"
        />
      </div>
    </section>

    <section v-if="favourites.length">
      <div class="flex items-baseline justify-between">
        <h2 class="section-title">
          {{ $t('favourites.title') }}
        </h2>
        <NuxtLink
          to="/favourites"
          class="mr-1 mb-2 text-[13px] font-medium text-accent hover:underline"
        >
          {{ $t('home.manage') }}
        </NuxtLink>
      </div>
      <div class="space-y-3">
        <FavouriteTeamCard
          v-for="team in favouriteTeams"
          :key="team.id"
          :team="team"
          :matches="teamMatches?.[team.id]"
        />
        <BookmarkList
          v-if="otherFavourites.length"
          :items="otherFavourites"
        >
          <template #action="{ item }">
            <FavouriteButton :item="item" />
          </template>
        </BookmarkList>
      </div>
    </section>

    <section v-if="recent.length">
      <div class="flex items-baseline justify-between">
        <h2 class="section-title">
          {{ $t('home.recent') }}
        </h2>
        <button
          type="button"
          class="mr-1 mb-2 text-[13px] text-muted hover:underline"
          @click="clear"
        >
          {{ $t('home.clearRecent') }}
        </button>
      </div>
      <BookmarkList :items="recent">
        <template #action="{ item }">
          <FavouriteButton :item="item" />
        </template>
      </BookmarkList>
    </section>
  </div>
</template>

<script setup lang="ts">
import type { MatchSummary } from '#shared/types/vbl'

const { favourites } = useFavourites()
const { recent, clear } = useRecent()

// Without favourites the home page starts with a search box. It stays for this visit, so
// starring a search result doesn't make the box (and the results) disappear.
const startEmpty = !favourites.value.length

const favouriteTeams = computed(() => favourites.value.filter(item => item.type === 'team'))
const otherFavourites = computed(() => favourites.value.filter(item => item.type !== 'team'))

// Matches of every favourite team, keyed by team id; `null` for a team whose matches failed to load.
const teamIds = computed(() => favouriteTeams.value.map(team => team.id))
const { data: teamMatches } = useAsyncData(
  () => `home-team-matches-${teamIds.value.join('|')}`,
  async () => Object.fromEntries(await Promise.all(teamIds.value.map(async id => [
    id,
    await vbl.teamMatches(id).catch(() => null)
  ] as const)))
)

/** The matches of favourite teams on one day, each once, seen from the (first) favourite team. */
const matchesOn = (date: string) => {
  const seen = new Map<string, { match: MatchSummary, perspective: string }>()
  for (const id of teamIds.value) {
    for (const match of teamMatches.value?.[id] ?? []) {
      if (match.date === date && !seen.has(match.id)) {
        seen.set(match.id, { match, perspective: id })
      }
    }
  }
  return [...seen.values()].sort((a, b) => (a.match.timestamp ?? 0) - (b.match.timestamp ?? 0))
}

/** "Vandaag" and "Morgen", each only when there are matches. */
const days = computed(() => [
  { key: 'today', matches: matchesOn(todayInBelgium()) },
  { key: 'tomorrow', matches: matchesOn(tomorrowInBelgium()) }
].filter(day => day.matches.length))
</script>
