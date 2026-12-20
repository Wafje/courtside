<template>
  <NuxtLink
    :to="matchPath(match.id, perspective)"
    class="no-highlights flex items-center gap-3 px-3.5 py-3 hover:bg-neutral/60"
  >
    <ResultBadge
      v-if="result"
      :result="result"
      size="md"
    />
    <span
      v-else
      class="flex size-[30px] shrink-0 items-center justify-center rounded-lg bg-neutral text-muted"
    >
      <ClockIcon
        class="size-4"
        aria-hidden="true"
      />
    </span>
    <div class="min-w-0 flex-1">
      <div class="truncate text-xs text-muted">
        {{ meta }}
      </div>
      <div class="truncate text-sm font-semibold">
        {{ opponentOf(match, perspective).name }}
      </div>
    </div>
    <MatchStatus :match="match" />
  </NuxtLink>
</template>

<script setup lang="ts">
import { ClockIcon } from '@heroicons/vue/24/outline'
import type { MatchSummary } from '#shared/types/vbl'

/** One match of a team as a single row with a label, e.g. "Laatste · za 19 dec · thuis". */
const props = defineProps<{
  match: MatchSummary
  perspective: string
  label: string
  /** Small extra label, e.g. "Beker". */
  tag?: string
}>()

const { t } = useI18n()

const result = computed(() => resultFor(props.match, props.perspective))
const meta = computed(() => [
  props.label,
  // "Vandaag" and "Morgen" already say the date.
  props.match.date === todayInBelgium() || props.match.date === tomorrowInBelgium() ? null : formatShortDate(props.match.date),
  t(isHomeTeam(props.match, props.perspective) ? 'match.home' : 'match.away').toLowerCase(),
  props.tag?.toLowerCase()
].filter(Boolean).join(' · '))
</script>
