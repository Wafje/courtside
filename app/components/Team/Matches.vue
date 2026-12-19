<template>
  <div>
    <div
      v-if="filters.length > 2"
      class="flex flex-wrap gap-2 pt-2"
    >
      <button
        v-for="option in filters"
        :key="option.value"
        type="button"
        class="no-highlights rounded-full px-3 py-1 text-xs font-medium"
        :class="option.value === filter ? 'bg-green-700 text-white' : 'bg-white text-gray-700 shadow-sm hover:bg-gray-100'"
        @click="filter = option.value"
      >
        {{ option.label }}
      </button>
    </div>
    <MatchList
      :key="filter"
      :matches="visible"
      :perspective="team.id"
      :tag-for="tagFor"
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
