<template>
  <div class="flex flex-col items-center">
    <div class="font-thin">
      {{ formatMatchDate(match.date, match.time) }}
    </div>
    <div class="py-1 flex flex-row justify-between w-full">
      <div class="flex-1 flex items-center justify-start">
        <TeamLogo :club-id="match.home.clubId" />
        <span class="px-2 text-xs font-thin">{{ match.home.name }}</span>
      </div>
      <div class="px-1 shrink font-semibold">
        <template v-if="score">
          <NuxtLink
            v-if="link"
            :to="`/match/${encodeGuid(match.id)}`"
            :class="badge"
          >
            {{ score }}
          </NuxtLink>
          <span
            v-else
            :class="['no-highlights', badge]"
          >
            {{ score }}
          </span>
        </template>
      </div>
      <div class="flex-1 flex items-center justify-end text-right">
        <span class="px-2 text-xs font-thin">{{ match.away.name }}</span>
        <TeamLogo :club-id="match.away.clubId" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { MatchSummary } from '#shared/types/vbl'

const props = defineProps<{
  match: MatchSummary
  /** Make the score a link to the match page. */
  link?: boolean
}>()

const score = computed(() => formatScore(props.match))
const badge = 'inline-flex items-center gap-x-1.5 rounded-md bg-white text-yellow-700 shadow-sm px-3 py-2 text-base font-semibold hover:bg-yellow-50'
</script>
