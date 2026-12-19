<template>
  <div>
    <ErrorState
      v-if="error"
      @retry="refresh()"
    />
    <template v-else-if="club">
      <h2 class="text-sm font-medium text-gray-500">
        Teams
      </h2>
      <ul
        role="list"
        class="mt-3 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3"
      >
        <li
          v-for="team in club.teams"
          :key="team.id"
          class="col-span-1"
        >
          <NuxtLink
            :to="`/team/${encodeGuid(team.id)}`"
            class="flex rounded-md shadow-xs"
          >
            <div class="flex w-16 shrink-0 items-center justify-center rounded-l-md text-sm font-medium text-white bg-[#EBCD35] hover:bg-gray-900">
              {{ team.shortName }}
            </div>
            <div class="flex flex-1 items-center justify-between truncate rounded-r-md border-b border-r border-t border-gray-200 bg-white">
              <div class="flex-1 truncate px-4 py-2 text-sm">
                <p class="font-medium text-gray-900 hover:text-gray-600">
                  {{ team.name }}
                </p>
                <p class="text-gray-500">
                  {{ team.category }}
                </p>
              </div>
            </div>
          </NuxtLink>
        </li>
      </ul>
    </template>
  </div>
</template>

<script setup lang="ts">
// Koninklijke Basket Avelgem. Phases 3 and 4 make the app work for any club.
const CLUB_ID = 'BVBL1441'

const { data: club, error, refresh } = await useClub(CLUB_ID)
</script>
