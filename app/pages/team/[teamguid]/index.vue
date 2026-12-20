<template>
  <div>
    <ErrorState
      v-if="teamError"
      @retry="refreshAll"
    />
    <template v-else-if="team">
      <AppTabs
        :tabs="[$t('team.matches'), $t('team.ranking'), $t('calendar.title')]"
        sticky
      >
        <template #header>
          <TeamHeader
            :team="team"
            :matches="matches ?? []"
          />
        </template>
        <template #tab-0>
          <ErrorState
            v-if="matchesError"
            :message="$t('match.listError')"
            @retry="refreshMatches()"
          />
          <TeamMatches
            v-else-if="matches"
            :team="team"
            :matches="matches"
          />
        </template>
        <template #tab-1>
          <TeamRanking
            :team="team"
            :matches="matches"
          />
        </template>
        <template #tab-2>
          <TeamCalendar :team-id="team.id" />
        </template>
      </AppTabs>
    </template>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  // The match list scrolls to the last played match itself; only back/forward
  // navigation lets the router restore the previous position.
  scrollToTop: () => useState<boolean>('nav-was-history').value,
})

const route = useRoute()
const teamId = computed(() => String(route.params.teamguid))

// Both requests start before either is awaited.
const [
  { data: team, error: teamError, refresh: refreshTeam },
  { data: matches, error: matchesError, refresh: refreshMatches }
] = await Promise.all([useTeam(teamId), useTeamMatches(teamId)])

const refreshAll = () => Promise.all([refreshTeam(), refreshMatches()])

usePageTitle(() => team.value?.name)
usePageHeader(() => ({
  context: team.value ? { label: team.value.clubName, to: clubPath(team.value.clubId) } : null,
  favourite: team.value ? teamBookmark(team.value) : null,
}))
useRecordVisit(() => team.value && teamBookmark(team.value))
</script>
