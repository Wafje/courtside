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
          R
        </th>
        <th
          scope="col"
          class="py-2 px-2 font-semibold"
        >
          Team
        </th>
        <th
          scope="col"
          class="hidden py-2 px-2 text-center font-semibold sm:table-cell"
        >
          W
        </th>
        <th
          scope="col"
          class="hidden py-2 px-2 text-center font-semibold sm:table-cell"
        >
          D
        </th>
        <th
          scope="col"
          class="hidden py-2 px-2 text-center font-semibold sm:table-cell"
        >
          L
        </th>
        <th
          scope="col"
          class="hidden py-2 px-2 text-center font-semibold sm:table-cell"
        >
          +
        </th>
        <th
          scope="col"
          class="hidden py-2 px-2 text-center font-semibold sm:table-cell"
        >
          -
        </th>
        <th
          scope="col"
          class="py-2 px-2 text-center font-semibold"
        >
          P
        </th>
      </tr>
    </thead>
    <tbody class="divide-y divide-white/5">
      <tr
        v-for="row in standings"
        :key="row.team.id"
      >
        <td class="text-yellow-600 px-2 text-left">
          {{ row.rank ?? '-' }}
        </td>
        <td class="px-2 text-left">
          {{ row.team.name }}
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

defineProps<{ standings: Standing[] }>()
</script>
