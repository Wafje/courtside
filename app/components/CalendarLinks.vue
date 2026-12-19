<template>
  <div class="flex flex-wrap gap-2">
    <a
      :href="vblCalendarUrl(teamId)"
      class="rounded-md bg-orange-600 px-3 py-1.5 font-semibold text-white hover:bg-orange-500"
    >{{ $t('calendar.subscribe') }}</a>
    <a
      :href="googleCalendarUrl(vblCalendarUrl(teamId))"
      target="_blank"
      rel="noopener"
      class="rounded-md bg-white px-3 py-1.5 font-semibold text-gray-700 ring-1 ring-gray-200 hover:bg-gray-50"
    >{{ $t('calendar.google') }}</a>
  </div>
</template>

<script setup lang="ts">
/** Subscribe links for Basketbal Vlaanderen's calendar feed of one team. */
defineProps<{ teamId: string }>()
</script>
