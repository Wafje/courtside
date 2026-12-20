<template>
  <figure class="score-flow">
    <figcaption class="sr-only">
      {{ $t('sheet.flow') }}
    </figcaption>

    <!-- Legend: identity never by colour alone -->
    <ul class="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
      <li
        v-for="side in SIDES"
        :key="side"
        class="flex items-center gap-1.5"
      >
        <span
          class="inline-block h-0.5 w-4 rounded-full"
          :style="{ background: `var(--series-${side})` }"
          aria-hidden="true"
        />
        {{ names[side] }}
      </li>
    </ul>

    <div
      ref="plot"
      class="relative touch-pan-y select-none"
      @pointermove="onPointer"
      @pointerdown="onPointer"
      @pointerleave="hover = null"
    >
      <svg
        :viewBox="`0 0 ${W} ${H}`"
        class="block h-auto w-full overflow-visible"
        role="img"
        :aria-label="ariaLabel"
      >
        <!-- Gridlines and y labels -->
        <g>
          <template
            v-for="tick in yTicks"
            :key="tick"
          >
            <line
              :x1="M.left"
              :x2="W - M.right"
              :y1="y(tick)"
              :y2="y(tick)"
              stroke="var(--grid)"
              stroke-width="1"
            />
            <text
              :x="M.left - 6"
              :y="y(tick)"
              text-anchor="end"
              dominant-baseline="middle"
              class="fill-[var(--text-secondary)] text-[11px] tabular-nums"
            >{{ tick }}</text>
          </template>
        </g>

        <!-- Period dividers and labels -->
        <g>
          <template
            v-for="(period, index) in periodSpans"
            :key="period.period"
          >
            <line
              v-if="index > 0"
              :x1="x(period.start)"
              :x2="x(period.start)"
              :y1="M.top"
              :y2="H - M.bottom"
              stroke="var(--grid)"
              stroke-width="1"
            />
            <text
              :x="x((period.start + period.end) / 2)"
              :y="H - M.bottom + 16"
              text-anchor="middle"
              class="fill-[var(--text-secondary)] text-[11px]"
            >{{ period.label }}</text>
          </template>
        </g>

        <!-- Score lines (steps: the score changes at each basket) -->
        <path
          v-for="side in SIDES"
          :key="side"
          :d="paths[side]"
          fill="none"
          :stroke="`var(--series-${side})`"
          stroke-width="2"
          stroke-linejoin="round"
          stroke-linecap="round"
        />

        <!-- End dots and values -->
        <template
          v-for="side in SIDES"
          :key="`end-${side}`"
        >
          <circle
            :cx="x(endTime)"
            :cy="y(final[side])"
            r="4"
            :fill="`var(--series-${side})`"
            stroke="var(--surface)"
            stroke-width="2"
          />
          <text
            v-if="endLabelsFit"
            :x="x(endTime) + 8"
            :y="y(final[side])"
            dominant-baseline="middle"
            class="fill-[var(--text-primary)] text-[12px] font-semibold tabular-nums"
          >{{ final[side] }}</text>
        </template>

        <!-- Crosshair -->
        <g v-if="hover">
          <line
            :x1="x(hover.time)"
            :x2="x(hover.time)"
            :y1="M.top"
            :y2="H - M.bottom"
            stroke="var(--text-secondary)"
            stroke-width="1"
          />
          <circle
            v-for="side in SIDES"
            :key="`hover-${side}`"
            :cx="x(hover.time)"
            :cy="y(hover.score[side])"
            r="4"
            :fill="`var(--series-${side})`"
            stroke="var(--surface)"
            stroke-width="2"
          />
        </g>
      </svg>

      <!-- Tooltip -->
      <div
        v-if="hover"
        class="pointer-events-none absolute top-0 z-10 rounded-md bg-card px-2 py-1 text-xs shadow-md ring-1 ring-line"
        :style="tooltipStyle"
      >
        <p class="text-muted">
          {{ $t('sheet.flowAt', { period: hover.periodLabel, minute: hover.minute }) }}
        </p>
        <p
          v-for="side in SIDES"
          :key="`tip-${side}`"
          class="flex items-center gap-1.5 whitespace-nowrap text-ink"
        >
          <span
            class="inline-block h-0.5 w-3 rounded-full"
            :style="{ background: `var(--series-${side})` }"
            aria-hidden="true"
          />
          <span class="max-w-40 truncate">{{ names[side] }}</span>
          <span class="ml-auto pl-2 font-semibold tabular-nums">{{ hover.score[side] }}</span>
        </p>
      </div>
    </div>

    <!-- Table view -->
    <details class="mt-2 text-sm">
      <summary class="cursor-pointer text-muted hover:text-ink">
        {{ $t('sheet.showTable') }}
      </summary>
      <table class="mt-2 w-full">
        <thead class="text-left text-muted">
          <tr>
            <th
              scope="col"
              class="py-1 font-medium"
            >
              {{ $t('sheet.period') }}
            </th>
            <th
              scope="col"
              class="py-1 font-medium"
            >
              {{ $t('sheet.minute') }}
            </th>
            <th
              scope="col"
              class="py-1 font-medium"
            >
              {{ $t('sheet.team') }}
            </th>
            <th
              scope="col"
              class="py-1 text-right font-medium"
            >
              {{ $t('sheet.points') }}
            </th>
            <th
              scope="col"
              class="py-1 text-right font-medium"
            >
              {{ $t('sheet.score') }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(point, index) in flow"
            :key="index"
            class="border-t border-line"
          >
            <td class="py-1">
              {{ periodLabel(point.period) }}
            </td>
            <td class="py-1 tabular-nums">
              {{ point.minute }}
            </td>
            <td class="max-w-0 truncate py-1">
              {{ names[point.side] }}
            </td>
            <td class="py-1 text-right tabular-nums">
              {{ point.points }}
            </td>
            <td class="py-1 text-right tabular-nums">
              {{ point.home }} - {{ point.away }}
            </td>
          </tr>
        </tbody>
      </table>
    </details>
  </figure>
</template>

<script setup lang="ts">
import { useElementSize } from '@vueuse/core'
import type { PeriodScore, ScorePoint } from '#shared/types/vbl'

const props = defineProps<{
  flow: ScorePoint[]
  periods: PeriodScore[]
  names: { home: string, away: string }
  /** Finished matches run the lines to the final buzzer; live ones stop at the last basket. */
  finished: boolean
}>()

type Side = 'home' | 'away'
const SIDES = ['home', 'away'] as const

const { t } = useI18n()

// --- Geometry: drawn at the plot's real width, so text stays at its CSS size ---
const plot = useTemplateRef<HTMLDivElement>('plot')
const { width: plotWidth } = useElementSize(plot)
const W = computed(() => Math.max(280, Math.round(plotWidth.value) || 360))
const H = 200
const M = { top: 8, right: 28, bottom: 24, left: 28 }

const periodLength = (period: number) => (period <= 4 ? 10 : 5)
const periodStart = (period: number) => {
  let start = 0
  for (let p = 1; p < period; p++) start += periodLength(p)
  return start
}
/** Minutes are whole numbers (1-10): place an event in the middle of its minute. */
const timeOf = (point: Pick<ScorePoint, 'period' | 'minute'>) =>
  periodStart(point.period) + Math.min(point.minute, periodLength(point.period)) - 0.5

const periodLabel = (period: number) => {
  const { key, n } = periodKey(period)
  return t(`sheet.${key}`, { n })
}

const lastPeriod = computed(() => Math.max(4, ...props.periods.map(p => p.period), ...props.flow.map(p => p.period)))
const totalTime = computed(() => periodStart(lastPeriod.value) + periodLength(lastPeriod.value))
const periodSpans = computed(() => Array.from({ length: lastPeriod.value }, (_, i) => {
  const period = i + 1
  return { period, start: periodStart(period), end: periodStart(period) + periodLength(period), label: periodLabel(period) }
}))

const final = computed(() => {
  const last = props.flow.at(-1)
  return { home: last?.home ?? 0, away: last?.away ?? 0 }
})
const endTime = computed(() => (props.finished ? totalTime.value : timeOf(props.flow.at(-1) ?? { period: 1, minute: 1 })))

const yMax = computed(() => Math.max(10, Math.ceil(Math.max(final.value.home, final.value.away) / 10) * 10))
const yTicks = computed(() => {
  const step = yMax.value > 60 ? 20 : 10
  return Array.from({ length: Math.floor(yMax.value / step) + 1 }, (_, i) => i * step)
})

const x = (time: number) => M.left + (time / totalTime.value) * (W.value - M.left - M.right)
const y = (score: number) => H - M.bottom - (score / yMax.value) * (H - M.top - M.bottom)

const paths = computed(() => {
  const build = (side: Side) => {
    let d = `M${x(0)},${y(0)}`
    let current = 0
    for (const point of props.flow) {
      if (point[side] !== current) {
        d += `H${x(timeOf(point))}V${y(point[side])}`
        current = point[side]
      }
    }
    return `${d}H${x(endTime.value)}`
  }
  return { home: build('home'), away: build('away') }
})

// Value labels at the line ends only when they don't overlap; the legend and tooltip carry the rest.
const endLabelsFit = computed(() => Math.abs(y(final.value.home) - y(final.value.away)) >= 14)

const ariaLabel = computed(() => `${t('sheet.flow')}: ${props.names.home} ${final.value.home}, ${props.names.away} ${final.value.away}`)

// --- Hover / touch ---
const hover = ref<{ time: number, minute: number, periodLabel: string, score: Record<Side, number>, left: number } | null>(null)

const onPointer = (event: PointerEvent) => {
  const box = plot.value?.getBoundingClientRect()
  if (!box) return
  const svgX = ((event.clientX - box.left) / box.width) * W.value
  const time = Math.min(Math.max(((svgX - M.left) / (W.value - M.left - M.right)) * totalTime.value, 0), endTime.value)
  // Score after the last basket at or before this moment.
  let score = { home: 0, away: 0 }
  for (const point of props.flow) {
    if (timeOf(point) > time) break
    score = { home: point.home, away: point.away }
  }
  const span = periodSpans.value.find(p => time < p.end) ?? periodSpans.value.at(-1)!
  hover.value = {
    time,
    minute: Math.min(Math.floor(time - span.start) + 1, periodLength(span.period)),
    periodLabel: span.label,
    score,
    left: (x(time) / W.value) * box.width,
  }
}

// Keep the tooltip inside the plot: right of the crosshair, or left of it near the right edge.
const tooltipStyle = computed(() => {
  if (!hover.value || !plot.value) return {}
  const flip = hover.value.left > plot.value.clientWidth * 0.6
  return flip
    ? { right: `${plot.value.clientWidth - hover.value.left + 8}px` }
    : { left: `${hover.value.left + 8}px` }
})
</script>

<style scoped>
/* Home and away colours from main.css (validated pair, light and dark). */
.score-flow {
  --series-home: var(--c-series-home);
  --series-away: var(--c-series-away);
  --surface: var(--c-card);
  --grid: var(--c-line);
  --text-primary: var(--c-ink);
  --text-secondary: var(--c-muted);
}
</style>
