<template>
  <details class="mb-4 rounded-md bg-white px-4 py-2 text-sm shadow-xs">
    <summary class="flex cursor-pointer items-center gap-2 py-1 font-medium text-gray-700">
      <CalendarDaysIcon
        class="h-5 w-5 text-gray-400"
        aria-hidden="true"
      />
      {{ $t('calendar.title') }}
    </summary>
    <p class="mt-1 text-gray-500">
      {{ $t('calendar.hint') }}
    </p>
    <CalendarLinks
      class="mt-2 pb-1"
      :team-id="teamId"
    />
  </details>
</template>

<script setup lang="ts">
import { CalendarDaysIcon } from '@heroicons/vue/24/outline'

defineProps<{ teamId: string }>()
</script>
