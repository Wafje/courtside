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
          <PouleMatches :poule-id="poule.id" />
        </template>
      </AppTabs>
    </template>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const pouleId = computed(() => String(route.params.pouleguid))

const { data: poule, error: pouleError, refresh: refreshPoule } = await usePoule(pouleId)
// To tell hidden standings (all zeros) from a season that hasn't started, one team's schedule
// is enough: any played match in this poule means the zeros are hidden standings.
const firstTeamId = computed(() => poule.value?.standings[0]?.team.id ?? null)
const { data: matches } = useAsyncData(
  () => `vbl-team-matches-${firstTeamId.value ?? 'none'}`,
  () => (firstTeamId.value ? vbl.teamMatches(firstTeamId.value) : Promise.resolve(null))
)

usePageTitle(() => poule.value?.name)
useRecordVisit(() => poule.value && pouleBookmark(poule.value))
</script>
