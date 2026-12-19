<template>
  <div class="py-4">
    <ErrorState
      v-if="error"
      @retry="retry"
    />
    <template v-else-if="poule">
      <h2 class="text-base font-semibold leading-7">
        Poule:
      </h2>
      <p class="font-thin">
        {{ poule.name }}<template v-if="team?.category">
          - {{ team.category }}
        </template>
      </p>
      <StandingsTable :standings="poule.standings" />
    </template>
    <p
      v-else
      class="font-thin"
    >
      No ranking available.
    </p>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ teamguid: string }>()

const { data: team, error: teamError, refresh: refreshTeam } = await useTeam(() => props.teamguid)

// The league is the team's first poule (cup poules follow). A poule switcher comes in phase 3.
const pouleId = computed(() => team.value?.poules[0]?.id)
const { data: poule, error: pouleError, refresh: refreshPoule } = await usePoule(pouleId)

const error = computed(() => teamError.value ?? pouleError.value)
const retry = async () => {
  await refreshTeam()
  await refreshPoule()
}
</script>
