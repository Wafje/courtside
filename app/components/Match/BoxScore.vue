<template>
  <div>
    <div class="card overflow-x-auto">
      <table class="w-full text-sm whitespace-nowrap">
        <thead class="border-b border-line text-xs text-muted">
          <tr>
            <th
              scope="col"
              class="w-8 py-2 pl-3 text-left font-medium"
            >
              {{ $t('boxScore.number') }}
            </th>
            <th
              scope="col"
              class="py-2 pl-1 text-left font-medium"
            >
              {{ $t('boxScore.name') }}
            </th>
            <th
              v-for="column in columns"
              :key="column"
              scope="col"
              class="w-9 py-2 text-center font-medium last:pr-2"
            >
              <abbr
                :title="$t(`boxScore.${column}Long`)"
                class="no-underline"
              >{{ $t(`boxScore.${column}`) }}</abbr>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="player in team.players"
            :key="player.id"
            class="border-b border-line"
          >
            <td class="py-2 pl-3 font-display text-base font-semibold text-muted tabular-nums">
              {{ player.number }}
            </td>
            <td
              class="max-w-0 truncate py-2 pl-1"
              :class="{ 'font-semibold': player.starter }"
            >
              {{ player.name }}
              <abbr
                v-if="player.captain"
                :title="$t('sheet.captain')"
                class="text-xs font-normal text-muted no-underline"
              >(K)</abbr>
            </td>
            <td
              v-for="column in columns"
              :key="column"
              class="py-2 text-center tabular-nums last:pr-2"
              :class="cellClass(column, player)"
            >
              {{ value(column, player) }}
            </td>
          </tr>
          <tr class="font-semibold">
            <td />
            <td class="py-2 pl-1">
              {{ $t('sheet.total') }}
            </td>
            <td
              v-for="column in columns"
              :key="column"
              class="py-2 text-center tabular-nums last:pr-2"
              :class="column === 'points' ? 'font-display text-base font-bold' : ''"
            >
              {{ total(column) }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p
      v-if="team.staff.length"
      class="mt-2 px-1 text-xs text-muted"
    >
      <template
        v-for="(member, index) in team.staff"
        :key="member.id"
      >
        <template v-if="index > 0">
          ·
        </template>
        {{ $t(`sheet.${member.role}`) }}: {{ member.name }}
      </template>
    </p>
  </div>
</template>

<script setup lang="ts">
import type { BoxScorePlayer, TeamSheet } from '#shared/types/vbl'

const props = defineProps<{ team: TeamSheet }>()

type Column = 'minutes' | 'points' | 'threes' | 'twos' | 'freeThrows' | 'fouls'

const hasMinutes = computed(() => props.team.players.some(player => player.minutes !== null))
const columns = computed<Column[]>(() => [
  ...(hasMinutes.value ? ['minutes' as const] : []),
  'points', 'threes', 'twos', 'freeThrows', 'fouls'
])

/** Two-pointers are not on the score sheet per player; they follow from the points. */
const twosOf = (player: BoxScorePlayer) => Math.max(0, Math.round((player.points - 3 * player.threes - player.freeThrows) / 2))

const value = (column: Column, player: BoxScorePlayer) =>
  (column === 'twos' ? twosOf(player) : player[column])

const total = (column: Column) =>
  (column === 'minutes' ? '' : props.team.players.reduce((sum, player) => sum + Number(value(column, player) ?? 0), 0))

const cellClass = (column: Column, player: BoxScorePlayer) => {
  if (column === 'points') {
    return 'font-display text-base font-bold'
  }
  if (column === 'fouls' && player.fouls >= 5) {
    return 'font-semibold text-live'
  }
  return 'text-muted'
}
</script>
