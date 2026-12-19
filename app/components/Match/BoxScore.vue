<template>
  <div class="py-2">
    <table class="w-full whitespace-nowrap text-left border-separate border-spacing-y-4">
      <colgroup>
        <col>
        <col class="w-full">
        <col>
        <col>
        <col>
        <col>
        <col v-if="hasMinutes">
      </colgroup>
      <thead class="border-b border-white/10 text-sm leading-6">
        <tr>
          <th
            scope="col"
            class="py-2 px-2 text-left font-semibold"
          >
            {{ $t('boxScore.number') }}
          </th>
          <th
            scope="col"
            class="py-2 px-2 font-semibold"
          >
            {{ $t('boxScore.name') }}
          </th>
          <th
            v-if="hasMinutes"
            scope="col"
            class="py-2 px-2 text-center font-semibold"
          >
            <abbr :title="$t('boxScore.minutesLong')">{{ $t('boxScore.minutes') }}</abbr>
          </th>
          <th
            scope="col"
            class="py-2 px-2 text-center font-semibold"
          >
            <abbr :title="$t('boxScore.foulsLong')">{{ $t('boxScore.fouls') }}</abbr>
          </th>
          <th
            scope="col"
            class="py-2 px-2 text-center font-semibold"
          >
            <abbr :title="$t('boxScore.freeThrowsLong')">{{ $t('boxScore.freeThrows') }}</abbr>
          </th>
          <th
            scope="col"
            class="py-2 px-2 text-center font-semibold"
          >
            <abbr :title="$t('boxScore.threesLong')">{{ $t('boxScore.threes') }}</abbr>
          </th>
          <th
            scope="col"
            class="py-2 px-2 text-center font-semibold"
          >
            <abbr :title="$t('boxScore.pointsLong')">{{ $t('boxScore.points') }}</abbr>
          </th>
        </tr>
      </thead>
      <tbody class="divide-y divide-white/5">
        <tr
          v-for="player in team.players"
          :key="player.id"
        >
          <td class="text-yellow-600 px-2 text-left">
            {{ player.number }}
          </td>
          <td
            class="px-2 text-left"
            :class="{ 'font-semibold': player.starter }"
          >
            {{ player.name }}
            <abbr
              v-if="player.captain"
              :title="$t('sheet.captain')"
              class="text-xs font-normal text-gray-500 no-underline"
            >(K)</abbr>
          </td>
          <td
            v-if="hasMinutes"
            class="px-2 text-center text-gray-600"
          >
            {{ player.minutes }}
          </td>
          <td
            class="px-2 text-center"
            :class="{ 'font-semibold text-red-700': player.fouls >= 5 }"
          >
            {{ player.fouls }}
          </td>
          <td class="px-2 text-center">
            {{ player.freeThrows }}
          </td>
          <td class="px-2 text-center">
            {{ player.threes }}
          </td>
          <td class="px-2 text-center font-semibold">
            {{ player.points }}
          </td>
        </tr>
      </tbody>
    </table>
    <p
      v-if="team.staff.length"
      class="px-2 text-sm text-gray-600"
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
import type { TeamSheet } from '#shared/types/vbl'

const props = defineProps<{ team: TeamSheet }>()

const hasMinutes = computed(() => props.team.players.some(player => player.minutes !== null))
</script>
