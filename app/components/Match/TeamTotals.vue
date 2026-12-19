<template>
  <table class="w-full table-fixed text-sm">
    <caption class="sr-only">
      {{ $t('sheet.totals') }}
    </caption>
    <thead class="text-gray-500">
      <tr>
        <th
          scope="col"
          class="w-[35%] truncate py-1 text-left font-medium"
        >
          {{ names.home }}
        </th>
        <th
          scope="col"
          class="py-1 text-center font-medium"
        >
          <span class="sr-only">{{ $t('sheet.totals') }}</span>
        </th>
        <th
          scope="col"
          class="w-[35%] truncate py-1 text-right font-medium"
        >
          {{ names.away }}
        </th>
      </tr>
    </thead>
    <tbody>
      <tr
        v-for="row in rows"
        :key="row.key"
        class="border-t border-gray-100"
      >
        <td
          class="py-1.5 text-left tabular-nums"
          :class="{ 'font-semibold': row.better && row.home > row.away }"
        >
          {{ row.home }}
        </td>
        <th
          scope="row"
          class="py-1.5 text-center font-normal text-gray-500"
        >
          {{ $t(`sheet.${row.key}`) }}
        </th>
        <td
          class="py-1.5 text-right tabular-nums"
          :class="{ 'font-semibold': row.better && row.away > row.home }"
        >
          {{ row.away }}
        </td>
      </tr>
    </tbody>
  </table>
</template>

<script setup lang="ts">
import type { TeamTotals } from '#shared/types/vbl'

const props = defineProps<{
  home: TeamTotals
  away: TeamTotals
  names: { home: string, away: string }
}>()

const keys = ['points', 'freeThrows', 'twos', 'threes', 'fouls', 'timeouts'] as const

// Bold the higher value only where more is better (not for fouls and time-outs).
const rows = computed(() => keys.map(key => ({
  key,
  home: props.home[key],
  away: props.away[key],
  better: key !== 'fouls' && key !== 'timeouts',
})))
</script>
