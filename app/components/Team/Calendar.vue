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
    <div class="mt-2 flex flex-wrap gap-2 pb-1">
      <a
        :href="webcalUrl"
        class="rounded-md bg-orange-600 px-3 py-1.5 font-semibold text-white hover:bg-orange-500"
      >{{ $t('calendar.subscribe') }}</a>
      <a
        :href="googleUrl"
        target="_blank"
        rel="noopener"
        class="rounded-md bg-white px-3 py-1.5 font-semibold text-gray-700 ring-1 ring-gray-200 hover:bg-gray-50"
      >{{ $t('calendar.google') }}</a>
      <a
        :href="feedUrl"
        download
        class="rounded-md bg-white px-3 py-1.5 font-semibold text-gray-700 ring-1 ring-gray-200 hover:bg-gray-50"
      >{{ $t('calendar.download') }}</a>
    </div>
  </details>
</template>

<script setup lang="ts">
import { CalendarDaysIcon } from '@heroicons/vue/24/outline'

const props = defineProps<{ teamId: string }>()

const feedUrl = computed(() => `${window.location.origin}/api/calendar/team/${encodeGuid(props.teamId)}.ics`)
// webcal:// makes calendar apps subscribe (and keep checking) instead of importing once.
const webcalUrl = computed(() => feedUrl.value.replace(/^https?:/, 'webcal:'))
const googleUrl = computed(() => `https://calendar.google.com/calendar/render?cid=${encodeURIComponent(webcalUrl.value)}`)
</script>
