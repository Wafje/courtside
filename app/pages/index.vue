<template>
  <div class="mx-auto max-w-2xl space-y-8">
    <AppSearch />

    <section v-if="todayMatches.length">
      <h2 class="mb-2 text-sm font-medium text-gray-500">
        {{ $t('match.today') }}
      </h2>
      <ul
        role="list"
        class="divide-y divide-gray-100 rounded-md bg-white px-3 shadow-xs"
      >
        <li
          v-for="{ match, perspective } in todayMatches"
          :key="match.id"
          class="py-2"
        >
          <MatchHeader
            :match="match"
            :perspective="perspective"
            link
          />
        </li>
      </ul>
    </section>

    <section v-if="favourites.length">
      <div class="mb-2 flex items-baseline justify-between">
        <h2 class="text-sm font-medium text-gray-500">
          {{ $t('favourites.title') }}
        </h2>
        <NuxtLink
          to="/favourites"
          class="text-sm text-orange-700 hover:underline"
        >
          {{ $t('favourites.share') }}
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
            <FavouriteButton
              class="text-gray-400"
              :item="item"
            />
          </template>
        </BookmarkList>
      </div>
    </section>

    <section
      v-else-if="!recent.length"
      class="rounded-md bg-white px-4 py-3 text-sm shadow-xs"
    >
      <h2 class="mb-2 font-medium text-gray-900">
        {{ $t('home.howToTitle') }}
      </h2>
      <ol class="list-decimal space-y-1 pl-5 text-gray-600">
        <li>{{ $t('home.howTo1') }}</li>
        <li>{{ $t('home.howTo2') }}</li>
        <li>{{ $t('home.howTo3') }}</li>
      </ol>
    </section>

    <section v-if="recent.length">
      <div class="mb-2 flex items-baseline justify-between">
        <h2 class="text-sm font-medium text-gray-500">
          {{ $t('home.recent') }}
        </h2>
        <button
          type="button"
          class="text-sm text-gray-500 hover:underline"
          @click="clear"
        >
          {{ $t('home.clearRecent') }}
        </button>
      </div>
      <BookmarkList :items="recent">
        <template #action="{ item }">
          <FavouriteButton
            class="text-gray-400"
            :item="item"
          />
        </template>
      </BookmarkList>
    </section>
  </div>
</template>

<script setup lang="ts">
import type { MatchSummary } from '#shared/types/vbl'

const { favourites } = useFavourites()
const { recent, clear } = useRecent()

const favouriteTeams = computed(() => favourites.value.filter(item => item.type === 'team'))
const otherFavourites = computed(() => favourites.value.filter(item => item.type !== 'team'))

// Matches of every favourite team, keyed by team id; `null` for a team whose matches failed to load.
const teamIds = computed(() => favouriteTeams.value.map(team => team.id))
const { data: teamMatches } = useAsyncData(
  () => `home-team-matches-${teamIds.value.join('|')}`,
  async () => Object.fromEntries(await Promise.all(teamIds.value.map(async id => [
    id,
    await $fetch<MatchSummary[]>(`/api/vbl/teams/${encodeGuid(id)}/matches`).catch(() => null)
  ] as const)))
)

/** Today's matches of favourite teams, each once, seen from the (first) favourite team. */
const todayMatches = computed(() => {
  const today = todayInBelgium()
  const seen = new Map<string, { match: MatchSummary, perspective: string }>()
  for (const id of teamIds.value) {
    for (const match of teamMatches.value?.[id] ?? []) {
      if (match.date === today && !seen.has(match.id)) {
        seen.set(match.id, { match, perspective: id })
      }
    }
  }
  return [...seen.values()].sort((a, b) => (a.match.timestamp ?? 0) - (b.match.timestamp ?? 0))
})
</script>
