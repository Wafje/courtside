<template>
  <div>
    <div class="mb-6 flex items-center gap-4">
      <TeamLogo
        :club-id="club.id"
        size="lg"
      />
      <div class="min-w-0 flex-1">
        <h1 class="text-xl font-semibold">
          {{ club.name }}
        </h1>
        <p
          v-if="club.address || club.city"
          class="text-sm text-gray-500"
        >
          {{ club.address ?? club.city }}
        </p>
        <a
          v-if="club.website"
          :href="club.website"
          target="_blank"
          rel="noopener"
          class="text-sm text-yellow-700 hover:underline"
        >{{ websiteLabel }}</a>
      </div>
      <FavouriteButton
        class="self-start text-gray-400"
        :item="clubBookmark(club)"
      />
    </div>

    <section
      v-for="group in teamsByCategory"
      :key="group.category"
      class="mb-6"
    >
      <h2 class="text-sm font-medium text-gray-500">
        {{ group.category || $t('club.teams') }}
      </h2>
      <ul
        role="list"
        class="mt-3 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3"
      >
        <li
          v-for="team in group.teams"
          :key="team.id"
          class="col-span-1"
        >
          <NuxtLink
            :to="teamPath(team.id)"
            class="flex rounded-md shadow-xs"
          >
            <div
              class="flex w-16 shrink-0 items-center justify-center rounded-l-md text-sm font-medium"
              :style="accentStyle(team.colour ?? club.colour)"
            >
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
    </section>

    <section
      v-if="club.venues.length"
      class="mb-6"
    >
      <h2 class="text-sm font-medium text-gray-500">
        {{ $t('club.venues') }}
      </h2>
      <ul
        role="list"
        class="mt-3 space-y-2"
      >
        <li
          v-for="venue in club.venues"
          :key="`${venue.name}-${venue.address}`"
          class="flex items-center justify-between gap-3 rounded-md bg-white px-4 py-2 text-sm shadow-xs"
        >
          <div class="min-w-0">
            <p class="truncate font-medium text-gray-900">
              {{ venue.name }}
            </p>
            <p class="truncate text-gray-500">
              {{ venue.address }}
            </p>
          </div>
          <button
            type="button"
            class="shrink-0 rounded-md p-2 text-yellow-700 hover:bg-yellow-50"
            :aria-label="$t('match.openInMaps', { place: venue.name })"
            @click="openPlace(venue.name, venue.address)"
          >
            <MapPinIcon
              class="h-5 w-5"
              aria-hidden="true"
            />
          </button>
        </li>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
import { MapPinIcon } from '@heroicons/vue/24/outline'
import type { Club, ClubTeam } from '#shared/types/vbl'

const props = defineProps<{ club: Club }>()

const { openPlace } = useVenueMaps()

const websiteLabel = computed(() => props.club.website?.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))

/** Teams grouped by category; `club.teams` is already sorted (seniors first, then youth from old to young). */
const teamsByCategory = computed(() => {
  const groups = new Map<string, ClubTeam[]>()
  for (const team of props.club.teams) {
    groups.set(team.category, [...(groups.get(team.category) ?? []), team])
  }
  return [...groups].map(([category, teams]) => ({ category, teams }))
})
</script>
