<template>
  <div>
    <ErrorState
      v-if="pouleError"
      @retry="refreshPoule()"
    />
    <template v-else-if="poule">
      <AppTabs
        :tabs="[$t('poule.ranking'), $t('poule.matches')]"
        sticky
      >
        <template #header>
          <h1 class="px-1 font-display text-[26px] leading-[1.05] font-bold">
            {{ poule.name }}
          </h1>
          <p
            v-if="poule.standings.length"
            class="mt-1 px-1 text-xs text-muted"
          >
            {{ $t('poule.teamCount', { n: poule.standings.length }) }}
          </p>
          <div
            v-if="poule.related.length"
            class="-mx-4 mt-3 flex gap-1.5 overflow-x-auto px-4"
          >
            <AppChip
              v-for="related in poule.related"
              :key="related.id"
              :to="poulePath(related.id)"
            >
              {{ related.name }}
            </AppChip>
          </div>
        </template>
        <template #tab-0>
          <StandingsHidden v-if="standingsHidden(poule.standings, poule.id, matches)" />
          <StandingsTable
            v-else-if="poule.standings.length"
            :standings="poule.standings"
            :highlight="favouriteTeamIds"
          />
          <p
            v-else
            class="card px-4 py-6 text-center text-sm text-muted"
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

const { favourites } = useFavourites()
const favouriteTeamIds = computed(() => favourites.value.filter(item => item.type === 'team').map(item => item.id))

usePageTitle(() => poule.value?.name)
usePageHeader(() => ({ favourite: poule.value ? pouleBookmark(poule.value) : null }))
useRecordVisit(() => poule.value && pouleBookmark(poule.value))
</script>
