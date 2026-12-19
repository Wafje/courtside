<template>
  <div class="py-4">
    <div
      v-if="team.poules.length > 1"
      class="mb-3 flex flex-wrap gap-2"
    >
      <button
        v-for="(option, index) in team.poules"
        :key="option.id"
        type="button"
        class="no-highlights rounded-full px-3 py-1 text-xs font-medium"
        :class="option.id === selectedId ? 'bg-green-700 text-white' : 'bg-white text-gray-700 shadow-sm hover:bg-gray-100'"
        @click="selectedId = option.id"
      >
        {{ index === 0 ? $t('team.league') : option.name }}
      </button>
    </div>

    <ErrorState
      v-if="error"
      @retry="refresh()"
    />
    <template v-else-if="poule">
      <h2 class="text-base font-semibold leading-7">
        Poule:
      </h2>
      <p class="font-thin">
        <NuxtLink
          :to="poulePath(poule.id)"
          class="hover:underline"
        >
          {{ poule.name }}
        </NuxtLink>
        - {{ team.category }}
      </p>
      <StandingsHidden v-if="standingsHidden(poule.standings, poule.id, matches)" />
      <StandingsTable
        v-else
        :standings="poule.standings"
        :highlight="team.id"
      />
    </template>
    <p
      v-else
      class="font-thin"
    >
      {{ $t('standings.none') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import type { MatchSummary, Team } from '#shared/types/vbl'

const props = defineProps<{
  team: Team
  /** The team's matches, to tell hidden standings from a season that hasn't started. */
  matches?: MatchSummary[] | null
}>()

// The league (first poule) by default; cup rounds can be picked when there are any.
const selectedId = ref(props.team.poules[0]?.id)
const { data: poule, error, refresh } = await usePoule(selectedId)
</script>
