<template>
  <div>
    <div
      v-if="team.poules.length > 1"
      class="-mx-4 mb-3 flex gap-1.5 overflow-x-auto px-4"
    >
      <AppChip
        v-for="(option, index) in team.poules"
        :key="option.id"
        :active="option.id === selectedId"
        @click="selectedId = option.id"
      >
        {{ index === 0 ? $t('team.league') : option.name }}
      </AppChip>
    </div>

    <ErrorState
      v-if="error"
      @retry="refresh()"
    />
    <template v-else-if="poule">
      <NuxtLink
        :to="poulePath(poule.id)"
        class="section-title flex items-center gap-1 hover:text-ink"
      >
        {{ poule.name }}
        <ChevronRightIcon
          class="size-3.5"
          aria-hidden="true"
        />
      </NuxtLink>
      <StandingsHidden v-if="standingsHidden(poule.standings, poule.id, matches)" />
      <StandingsTable
        v-else
        :standings="poule.standings"
        :highlight="[team.id]"
      />
    </template>
    <p
      v-else
      class="card px-4 py-6 text-center text-sm text-muted"
    >
      {{ $t('standings.none') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { ChevronRightIcon } from '@heroicons/vue/20/solid'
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
