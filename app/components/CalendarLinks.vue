<template>
  <div class="flex flex-wrap gap-2 text-sm">
    <a
      :href="vblCalendarUrl(teamId)"
      class="inline-flex h-9 items-center rounded-full bg-ink px-4 font-semibold text-bg hover:opacity-90"
    >{{ $t('calendar.subscribe') }}</a>
    <a
      :href="googleCalendarUrl(vblCalendarUrl(teamId))"
      target="_blank"
      rel="noopener"
      class="inline-flex h-9 items-center rounded-full border border-line bg-card px-4 font-semibold hover:bg-neutral"
    >{{ $t('calendar.google') }}</a>
  </div>
</template>

<script setup lang="ts">
/** Subscribe links for Basketbal Vlaanderen's calendar feed of one team. */
defineProps<{ teamId: string }>()
</script>
