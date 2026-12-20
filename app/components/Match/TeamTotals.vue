<template>
  <section class="card px-4 py-3">
    <h2 class="mb-1 text-[13px] font-semibold text-muted">
      {{ $t('sheet.totals') }}
    </h2>
    <table class="w-full table-fixed text-sm">
      <thead class="text-[11px] font-semibold text-muted">
        <tr>
          <th
            scope="col"
            class="w-[30%] truncate py-1 text-left font-semibold"
          >
            {{ names.home }}
          </th>
          <th
            scope="col"
            class="py-1"
          >
            <span class="sr-only">{{ $t('sheet.totals') }}</span>
          </th>
          <th
            scope="col"
            class="w-[30%] truncate py-1 text-right font-semibold"
          >
            {{ names.away }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="row in rows"
          :key="row.key"
          class="border-t border-line"
        >
          <td
            class="py-1.5 text-left font-display text-lg tabular-nums"
            :class="row.better && row.home > row.away ? 'font-bold' : 'font-medium text-muted'"
          >
            {{ row.home }}
          </td>
          <th
            scope="row"
            class="py-1.5 text-center text-xs font-normal text-muted"
          >
            {{ $t(`sheet.${row.key}`) }}
          </th>
          <td
            class="py-1.5 text-right font-display text-lg tabular-nums"
            :class="row.better && row.away > row.home ? 'font-bold' : 'font-medium text-muted'"
          >
            {{ row.away }}
          </td>
        </tr>
      </tbody>
    </table>
  </section>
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
