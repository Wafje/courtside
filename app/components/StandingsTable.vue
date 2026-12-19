<template>
  <table class="mt-4 w-full whitespace-nowrap text-left border-separate border-spacing-y-4">
    <colgroup>
      <col>
      <col class="w-full sm:w-6/12">
      <col>
      <col>
      <col>
      <col>
      <col>
      <col>
    </colgroup>
    <thead class="border-b border-white/10 text-sm leading-6">
      <tr>
        <th
          scope="col"
          class="py-2 px-2 text-left font-semibold"
        >
          {{ $t('standings.rank') }}
        </th>
        <th
          scope="col"
          class="py-2 px-2 font-semibold"
        >
          {{ $t('standings.team') }}
        </th>
        <th
          scope="col"
          class="hidden py-2 px-2 text-center font-semibold sm:table-cell"
        >
          <abbr :title="$t('standings.wonLong')">{{ $t('standings.won') }}</abbr>
        </th>
        <th
          scope="col"
          class="hidden py-2 px-2 text-center font-semibold sm:table-cell"
        >
          <abbr :title="$t('standings.drawnLong')">{{ $t('standings.drawn') }}</abbr>
        </th>
        <th
          scope="col"
          class="hidden py-2 px-2 text-center font-semibold sm:table-cell"
        >
          <abbr :title="$t('standings.lostLong')">{{ $t('standings.lost') }}</abbr>
        </th>
        <th
          scope="col"
          class="hidden py-2 px-2 text-center font-semibold sm:table-cell"
        >
          <abbr :title="$t('standings.pointsForLong')">{{ $t('standings.pointsFor') }}</abbr>
        </th>
        <th
          scope="col"
          class="hidden py-2 px-2 text-center font-semibold sm:table-cell"
        >
          <abbr :title="$t('standings.pointsAgainstLong')">{{ $t('standings.pointsAgainst') }}</abbr>
        </th>
        <th
          scope="col"
          class="py-2 px-2 text-center font-semibold"
        >
          <abbr :title="$t('standings.pointsLong')">{{ $t('standings.points') }}</abbr>
        </th>
      </tr>
    </thead>
    <tbody class="divide-y divide-white/5">
      <tr
        v-for="row in standings"
        :key="row.team.id"
        :class="row.team.id === highlight ? 'bg-yellow-100 font-semibold' : ''"
      >
        <td class="text-yellow-600 px-2 text-left">
          {{ row.rank ?? '-' }}
        </td>
        <td class="px-2 text-left">
          <TeamLink :team="row.team" />
        </td>
        <td class="hidden px-2 text-center sm:table-cell font-thin">
          {{ row.won }}
        </td>
        <td class="hidden px-2 text-center sm:table-cell font-thin">
          {{ row.drawn }}
        </td>
        <td class="hidden px-2 text-center sm:table-cell font-thin">
          {{ row.lost }}
        </td>
        <td class="hidden px-2 text-center sm:table-cell font-thin">
          {{ row.pointsFor }}
        </td>
        <td class="hidden px-2 text-center sm:table-cell font-thin">
          {{ row.pointsAgainst }}
        </td>
        <td class="px-2 text-center">
          {{ row.points }}
        </td>
      </tr>
    </tbody>
  </table>
</template>

<script setup lang="ts">
import type { Standing } from '#shared/types/vbl'

defineProps<{
  standings: Standing[]
  /** Team id whose row stands out. */
  highlight?: string
}>()
</script>
