<template>
  <button
    type="button"
    class="no-highlights inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-soft px-3.5 text-[13px] font-semibold text-soft-ink hover:brightness-95"
    :aria-label="$t('match.openInMaps', { place: name ?? $t('match.theVenue') })"
    @click="openPlace(name, address)"
  >
    <MapPinIcon
      class="size-3.5"
      aria-hidden="true"
    />
    {{ $t('match.route') }}
  </button>
</template>

<script setup lang="ts">
import { MapPinIcon } from '@heroicons/vue/24/outline'

/** Opens the venue in the device's maps app. */
defineProps<{ name: string | null, address: string }>()

const { openPlace } = useVenueMaps()
</script>
