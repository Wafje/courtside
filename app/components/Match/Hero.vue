<template>
  <section class="card flex flex-col gap-2 px-[18px] pt-3.5 pb-4">
    <NuxtLink
      :to="poulePath(match.poule.id)"
      class="truncate text-center text-xs font-medium text-muted hover:text-ink"
    >
      {{ match.poule.name }}
    </NuxtLink>
    <div class="grid grid-cols-2 gap-4">
      <NuxtLink
        v-for="side in (['home', 'away'] as const)"
        :key="side"
        :to="teamPath(match[side].id)"
        class="flex min-w-0 flex-col gap-0.5"
        :class="side === 'home' ? 'items-start' : 'items-end text-right'"
      >
        <span
          v-if="match.score"
          class="font-display text-[64px] leading-[.9] tabular-nums"
          :class="winner && winner !== side ? 'font-semibold text-faint' : 'font-bold'"
        >{{ match.score[side] }}</span>
        <TeamLogo
          v-else
          :club-id="match[side].clubId"
          size="lg"
          class="mb-1"
        />
        <span class="font-display text-[19px] leading-[1.1] font-semibold">{{ match[side].name }}</span>
        <span class="text-xs text-muted">{{ sideLabel(side) }}</span>
      </NuxtLink>
    </div>
    <span
      class="self-center rounded-xl px-3 py-1 text-xs font-semibold"
      :class="live ? 'bg-live text-card' : 'bg-soft text-soft-ink'"
    >{{ status }}</span>
  </section>
</template>

<script setup lang="ts">
import type { MatchSummary } from '#shared/types/vbl'

const props = defineProps<{
  match: MatchSummary
  /** The team the match was opened from: its side says "winst" or "verlies". */
  perspective?: string
  live?: boolean
}>()

const { t } = useI18n()

const winner = computed(() => winnerOf(props.match))

const sideLabel = (side: 'home' | 'away') => {
  const label = t(side === 'home' ? 'match.home' : 'match.away')
  const result = props.perspective === props.match[side].id ? resultFor(props.match, props.perspective) : null
  return result ? `${label} · ${t(`result.long.${result}`).toLowerCase()}` : label
}

const status = computed(() => {
  const when = [formatShortDate(props.match.date), props.match.time].filter(Boolean).join(' · ')
  if (props.live) {
    return t('match.live')
  }
  if (props.match.played) {
    return `${t('match.final')} · ${when}`
  }
  // Past and still no result: postponed, or the result isn't entered yet.
  if ((props.match.date ?? '') < todayInBelgium()) {
    return `${t('match.noResult')} · ${when}`
  }
  return when
})
</script>
