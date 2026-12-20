<template>
  <div>
    <div
      v-if="filters.length > 2"
      class="-mx-4 mb-3 flex gap-1.5 overflow-x-auto px-4"
    >
      <AppChip
        v-for="option in filters"
        :key="option.value"
        :active="option.value === filter"
        @click="filter = option.value"
      >
        {{ option.label }}
      </AppChip>
    </div>
    <MatchList
      :key="filter"
      :matches="visible"
      :perspective="team.id"
      :tag-for="tagFor"
      group-by="status"
      auto-scroll
    />
  </div>
</template>

<script setup lang="ts">
import type { MatchSummary, Team } from '#shared/types/vbl'
import type { Competition } from '~/utils/vbl'

const props = defineProps<{ team: Team, matches: MatchSummary[] }>()

const { t } = useI18n()
const label = (competition: Competition | 'all') => t(`competition.${competition}`)

const filter = ref<Competition | 'all'>('all')

// Only offer filters for competitions this team actually has matches in.
const filters = computed(() => {
  const present = new Set(props.matches.map(m => competitionOf(m, props.team)))
  return [
    { value: 'all' as const, label: label('all') },
    ...(['league', 'cup', 'friendly'] as const)
      .filter(c => present.has(c))
      .map(c => ({ value: c, label: label(c) }))
  ]
})

const visible = computed(() => filter.value === 'all'
  ? props.matches
  : props.matches.filter(m => competitionOf(m, props.team) === filter.value))

/** League matches need no label; cup matches and friendlies get one. */
const tagFor = (match: MatchSummary) => {
  const competition = competitionOf(match, props.team)
  return competition === 'league' ? undefined : label(competition)
}
</script>
