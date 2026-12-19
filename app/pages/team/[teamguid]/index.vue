<template>
  <div class="mx-auto max-w-2xl">
    <ErrorState
      v-if="teamError"
      @retry="refreshAll"
    />
    <template v-else-if="team">
      <AppBreadcrumbs
        :items="[
          { label: team.clubName, to: clubPath(team.clubId) },
          { label: team.shortName },
        ]"
      />
      <TeamHeader
        :team="team"
        :matches="matches ?? []"
      />
      <TeamCalendar :team-id="team.id" />
      <AppTabs
        class="mt-4"
        :tabs="[$t('team.matches'), $t('team.ranking')]"
      >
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
useRecordVisit(() => team.value && teamBookmark(team.value))
</script>
