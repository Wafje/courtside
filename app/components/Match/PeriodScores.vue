<template>
  <section class="card px-4 py-2.5">
    <table class="w-full table-fixed">
      <caption class="sr-only">
        {{ $t('sheet.periods') }}
      </caption>
      <thead>
        <tr class="text-[11px] font-semibold text-muted">
          <th
            scope="col"
            class="w-[40%] py-1 text-left"
          >
            <span class="sr-only">{{ $t('sheet.team') }}</span>
          </th>
          <th
            v-for="period in periods"
            :key="period.period"
            scope="col"
            class="py-1 text-center font-semibold"
          >
            <abbr
              :title="periodLabel(period.period, true)"
              class="no-underline"
            >{{ periodLabel(period.period) }}</abbr>
          </th>
          <th
            scope="col"
            class="py-1 text-center font-semibold"
          >
            {{ $t('sheet.totalShort') }}
          </th>
        </tr>
      </thead>
      <tbody class="font-display">
        <tr
          v-for="side in (['home', 'away'] as const)"
          :key="side"
        >
          <th
            scope="row"
            class="truncate py-0.5 pr-2 text-left text-lg font-semibold"
          >
            {{ names[side] }}
          </th>
          <td
            v-for="period in periods"
            :key="period.period"
            class="py-0.5 text-center text-xl tabular-nums"
            :class="period[side] > period[other(side)] ? 'font-semibold' : 'font-medium text-muted'"
          >
            {{ period[side] }}
          </td>
          <td
            class="py-0.5 text-center text-[22px] font-bold tabular-nums"
            :class="totals[side] > totals[other(side)] ? 'text-accent' : ''"
          >
            {{ totals[side] }}
          </td>
        </tr>
      </tbody>
    </table>
  </section>
</template>

<script setup lang="ts">
import type { PeriodScore } from '#shared/types/vbl'

const props = defineProps<{
  periods: PeriodScore[]
  names: { home: string, away: string }
}>()

const { t } = useI18n()

const other = (side: 'home' | 'away') => (side === 'home' ? 'away' : 'home')

const periodLabel = (period: number, long = false) => {
  const { key, n } = periodKey(period)
  return t(`sheet.${key}${long ? 'Long' : ''}`, { n })
}

const totals = computed(() => ({
  home: props.periods.reduce((sum, p) => sum + p.home, 0),
  away: props.periods.reduce((sum, p) => sum + p.away, 0),
}))
</script>
