<template>
  <div class="mx-auto max-w-2xl">
    <ErrorState
      v-if="pouleError"
      @retry="refreshPoule()"
    />
    <template v-else-if="poule">
      <div class="mb-1 flex items-start gap-2">
        <h1 class="flex-1 text-lg font-semibold">
          {{ poule.name }}
        </h1>
        <FavouriteButton
          class="text-gray-400"
          :item="pouleBookmark(poule)"
        />
      </div>
      <div
        v-if="poule.related.length"
        class="mb-3 flex flex-wrap items-center gap-2 text-xs"
      >
        <span class="text-gray-500">{{ $t('poule.otherSeries') }}</span>
        <NuxtLink
          v-for="related in poule.related"
          :key="related.id"
          :to="poulePath(related.id)"
          class="rounded-full bg-white px-3 py-1 font-medium text-gray-700 shadow-sm hover:bg-gray-100"
        >
          {{ related.name }}
        </NuxtLink>
      </div>
      <AppTabs :tabs="[$t('poule.ranking'), $t('poule.matches')]">
        <template #tab-0>
          <StandingsHidden v-if="standingsHidden(poule.standings, poule.id, matches)" />
          <StandingsTable
            v-else-if="poule.standings.length"
            :standings="poule.standings"
          />
          <p
            v-else
            class="py-8 text-center font-thin"
          >
            {{ $t('standings.none') }}
          </p>
        </template>
        <template #tab-1>
          <ErrorState
            v-if="matchesError"
            :message="$t('match.listError')"
            @retry="refreshMatches()"
          />
          <p
            v-else-if="matchesStatus === 'pending'"
            class="py-8 text-center font-thin"
          >
            {{ $t('match.loadingList') }}
          </p>
          <MatchList
            v-else
            :matches="matches ?? []"
            auto-scroll
          />
        </template>
      </AppTabs>
    </template>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const pouleId = computed(() => String(route.params.pouleguid))

const { data: poule, error: pouleError, refresh: refreshPoule } = await usePoule(pouleId)
// Combines the schedules of every team in the poule, so it can take a moment:
// load it in the background and only show it on the Matches tab.
const {
  data: matches,
  error: matchesError,
  status: matchesStatus,
  refresh: refreshMatches,
} = usePouleMatches(pouleId)

usePageTitle(() => poule.value?.name)
useRecordVisit(() => poule.value && pouleBookmark(poule.value))
</script>
