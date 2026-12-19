<template>
  <article class="rounded-md bg-white px-3 py-2 shadow-xs">
    <div class="flex items-center gap-3">
      <TeamLogo
        :club-id="team.clubId"
        link
      />
      <NuxtLink
        :to="teamPath(team.id)"
        class="min-w-0 flex-1 text-sm"
      >
        <span class="block truncate font-medium text-gray-900">{{ team.name }}</span>
        <span
          v-if="team.detail"
          class="block truncate text-gray-500"
        >{{ team.detail }}</span>
      </NuxtLink>
      <FavouriteButton
        class="text-gray-400"
        :item="team"
      />
    </div>
    <p
      v-if="matches === null"
      class="py-2 text-sm text-gray-500"
    >
      {{ $t('common.loadError') }}
    </p>
    <template v-else-if="matches">
      <div
        v-if="last"
        class="mt-2 border-t border-gray-100 pt-2"
      >
        <h3 class="text-xs font-medium uppercase tracking-wide text-gray-400">
          {{ $t('match.last') }}
        </h3>
        <MatchHeader
          :match="last"
          :perspective="team.id"
          link
        />
      </div>
      <div
        v-if="next"
        class="mt-2 border-t border-gray-100 pt-2"
      >
        <h3 class="text-xs font-medium uppercase tracking-wide text-gray-400">
          {{ $t(next.date === todayInBelgium() ? 'match.today' : 'match.next') }}
        </h3>
        <MatchHeader
          :match="next"
          :perspective="team.id"
          link
        />
      </div>
    </template>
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

const last = computed(() => props.matches?.[lastPlayedIndex(props.matches)] ?? null)
// The first unplayed match from today on: a match later today is the next one, and is
// labelled "Vandaag". Unplayed matches in the past (postponed, no result yet) are not "next".
const next = computed(() => {
  const today = todayInBelgium()
  return props.matches?.find(m => !m.played && (m.date ?? '') >= today) ?? null
})
</script>
