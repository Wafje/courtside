<template>
  <table class="w-full text-sm">
    <caption class="sr-only">
      {{ $t('sheet.periods') }}
    </caption>
    <thead class="text-gray-500">
      <tr>
        <th
          scope="col"
          class="py-1 pr-2 text-left font-medium"
        >
          <span class="sr-only">{{ $t('sheet.team') }}</span>
        </th>
        <th
          v-for="period in periods"
          :key="period.period"
          scope="col"
          class="w-10 py-1 text-center font-medium"
        >
          <abbr :title="periodLabel(period.period, true)">{{ periodLabel(period.period) }}</abbr>
        </th>
        <th
          scope="col"
          class="w-12 py-1 text-center font-semibold text-gray-700"
        >
          {{ $t('sheet.total') }}
        </th>
      </tr>
    </thead>
    <tbody>
      <tr
        v-for="side in (['home', 'away'] as const)"
        :key="side"
        class="border-t border-gray-100"
      >
        <th
          scope="row"
          class="max-w-0 truncate py-1.5 pr-2 text-left font-normal"
        >
          {{ names[side] }}
        </th>
        <td
          v-for="period in periods"
          :key="period.period"
          class="py-1.5 text-center tabular-nums"
          :class="period[side] > period[side === 'home' ? 'away' : 'home'] ? 'font-semibold' : 'text-gray-600'"
        >
          {{ period[side] }}
        </td>
        <td class="py-1.5 text-center font-semibold tabular-nums">
          {{ totals[side] }}
        </td>
      </tr>
    </tbody>
  </table>
</template>

<script setup lang="ts">
import type { PeriodScore } from '#shared/types/vbl'

const props = defineProps<{
  periods: PeriodScore[]
  names: { home: string, away: string }
}>()

const { t } = useI18n()

const periodLabel = (period: number, long = false) => {
  const { key, n } = periodKey(period)
  return t(`sheet.${key}${long ? 'Long' : ''}`, { n })
}

const totals = computed(() => ({
  home: props.periods.reduce((sum, p) => sum + p.home, 0),
  away: props.periods.reduce((sum, p) => sum + p.away, 0),
}))
</script>
