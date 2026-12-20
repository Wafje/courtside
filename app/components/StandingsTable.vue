<template>
  <div class="card overflow-hidden">
    <table class="w-full table-fixed text-sm whitespace-nowrap">
      <thead class="border-b border-line text-xs text-muted">
        <tr>
          <th
            scope="col"
            class="w-9 py-2 pl-3 text-left font-medium"
          >
            {{ $t('standings.rank') }}
          </th>
          <th
            scope="col"
            class="py-2 pl-1 text-left font-medium"
          >
            {{ $t('standings.team') }}
          </th>
          <th
            v-for="column in columns"
            :key="column.key"
            scope="col"
            class="py-2 text-center font-medium"
            :class="[column.wide ? 'hidden w-11 sm:table-cell' : 'w-8', column.key === 'points' ? 'w-10 pr-2' : '']"
          >
            <abbr
              :title="$t(`standings.${column.key}Long`)"
              class="no-underline"
            >{{ $t(`standings.${column.key}`) }}</abbr>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="row in standings"
          :key="row.team.id"
          class="border-b border-line last:border-0"
          :class="highlight?.includes(row.team.id) ? 'bg-soft text-soft-ink' : ''"
        >
          <td class="py-2.5 pl-3 font-display text-base font-bold">
            {{ row.rank ?? '–' }}
          </td>
          <td class="truncate py-2.5 pl-1">
            <NuxtLink
              :to="teamPath(row.team.id)"
              class="font-semibold hover:underline"
            >
              {{ row.team.name }}
            </NuxtLink>
          </td>
          <td
            v-for="column in columns"
            :key="column.key"
            class="py-2.5 text-center tabular-nums"
            :class="[
              column.wide ? 'hidden sm:table-cell' : '',
              column.key === 'points' ? 'pr-2 font-display text-base font-bold' : (highlight?.includes(row.team.id) ? '' : 'text-muted'),
            ]"
          >
            {{ row[column.key] }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import type { Standing } from '#shared/types/vbl'

defineProps<{
  standings: Standing[]
  /** Team ids whose rows stand out (the team itself, or favourites). */
  highlight?: string[]
}>()

// Basketball has no draws, so there is no draw column. Points for/against only on wider screens.
const columns: Array<{ key: 'played' | 'won' | 'lost' | 'pointsFor' | 'pointsAgainst' | 'points', wide?: boolean }> = [
  { key: 'played' },
  { key: 'won' },
  { key: 'lost' },
  { key: 'pointsFor', wide: true },
  { key: 'pointsAgainst', wide: true },
  { key: 'points' }
]
</script>
