<template>
  <div>
    <MatchHeader
      class="pt-4"
      :match="match"
      :perspective="perspective"
      :tag="tag"
      link
    />
    <div class="flex justify-end py-4">
      <button
        v-if="match.venueName"
        type="button"
        class="inline-flex items-center gap-x-1.5 rounded-md bg-white text-yellow-700 shadow-sm px-3 py-2 text-xs font-semibold hover:bg-yellow-50"
        @click="openMatchVenue(match.id)"
      >
        {{ match.venueName }}
        <MapPinIcon
          class="-mr-0.5 h-5 w-5"
          aria-hidden="true"
        />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { MapPinIcon } from '@heroicons/vue/24/outline'
import type { MatchSummary } from '#shared/types/vbl'

defineProps<{
  match: MatchSummary
  perspective?: string
  tag?: string
}>()

const { openMatchVenue } = useVenueMaps()
</script>
