<template>
  <section class="card px-4 py-4 text-sm">
    <div class="flex items-center gap-2 font-semibold">
      <CalendarDaysIcon
        class="size-5 text-muted"
        aria-hidden="true"
      />
      {{ $t('calendar.title') }}
    </div>
    <p class="mt-1.5 text-muted">
      {{ $t('calendar.hint') }}
    </p>
    <CalendarLinks
      class="mt-3"
      :team-id="teamId"
    />
  </section>
</template>

<script setup lang="ts">
import { CalendarDaysIcon } from '@heroicons/vue/24/outline'

defineProps<{ teamId: string }>()
</script>
