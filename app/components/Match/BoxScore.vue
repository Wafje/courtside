<template>
  <div class="py-2">
    <table class="w-full whitespace-nowrap text-left border-separate border-spacing-y-4">
      <colgroup>
        <col>
        <col class="w-full">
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
            #
          </th>
          <th
            scope="col"
            class="py-2 px-2 font-semibold"
          >
            Name
          </th>
          <th
            scope="col"
            class="py-2 px-2 text-center font-semibold"
          >
            F
          </th>
          <th
            scope="col"
            class="py-2 px-2 text-center font-semibold"
          >
            3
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
          v-for="player in players"
          :key="player.id"
        >
          <td class="text-yellow-600 px-2 text-left">
            {{ player.number }}
          </td>
          <td class="px-2 text-left">
            {{ player.name }}
          </td>
          <td class="px-2 text-center">
            {{ player.fouls }}
          </td>
          <td class="px-2 text-center">
            {{ player.threes }}
          </td>
          <td class="px-2 text-center">
            {{ player.points }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import type { BoxScorePlayer } from '#shared/types/vbl'

defineProps<{ players: BoxScorePlayer[] }>()
</script>
