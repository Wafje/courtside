<template>
  <div class="space-y-5">
    <section class="card flex items-center gap-3.5 p-4">
      <TeamLogo
        :club-id="club.id"
        size="lg"
      />
      <div class="flex min-w-0 flex-1 flex-col gap-1">
        <h1 class="font-display text-[26px] leading-[1.05] font-bold">
          {{ club.name }}
        </h1>
        <div class="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted">
          <span v-if="club.city">{{ club.city }}</span>
          <span
            v-if="club.colour"
            class="inline-block size-3 rounded-[3px] shadow-[inset_0_0_0_1px_rgb(0_0_0/.25)]"
            :style="{ backgroundColor: club.colour }"
            :title="$t('club.colour')"
          />
          <a
            v-if="club.website"
            :href="club.website"
            target="_blank"
            rel="noopener"
            class="text-accent hover:underline"
          >{{ websiteLabel }}</a>
        </div>
      </div>
    </section>

    <section v-if="seniors.length">
      <h2 class="section-title">
        {{ $t('club.seniors') }}
      </h2>
      <ul
        role="list"
        class="card divide-y divide-line overflow-hidden"
      >
        <li
          v-for="team in seniors"
          :key="team.id"
        >
          <NuxtLink
            :to="teamPath(team.id)"
            class="no-highlights flex items-center gap-3 px-3.5 py-2.5 hover:bg-neutral/60"
          >
            <span class="w-16 shrink-0 font-display text-[22px] font-bold">{{ team.shortName }}</span>
            <div class="min-w-0 flex-1">
              <div class="truncate text-sm font-semibold">
                {{ team.category }}
              </div>
              <div
                v-if="team.poules[0]"
                class="truncate text-xs text-muted"
              >
                {{ team.poules[0].name }}
              </div>
            </div>
            <ChevronRightIcon
              class="size-4 shrink-0 text-faint"
              aria-hidden="true"
            />
          </NuxtLink>
        </li>
      </ul>
    </section>

    <section v-if="youth.length">
      <h2 class="section-title">
        {{ $t('club.youth') }}
      </h2>
      <ul
        role="list"
        class="grid grid-cols-3 gap-2 sm:grid-cols-4"
      >
        <li
          v-for="team in youth"
          :key="team.id"
        >
          <NuxtLink
            :to="teamPath(team.id)"
            class="no-highlights card flex h-full flex-col gap-px rounded-xl! px-3 py-2.5 hover:bg-neutral/60"
          >
            <span class="font-display text-xl leading-tight font-bold">{{ team.shortName }}</span>
            <span class="line-clamp-2 text-[11px] text-muted">{{ youthLabel(team.category) }}</span>
          </NuxtLink>
        </li>
      </ul>
    </section>

    <section
      v-if="club.venues.length"
      class="space-y-2"
    >
      <h2 class="section-title mb-0!">
        {{ $t(club.venues.length > 1 ? 'club.venues' : 'club.venue') }}
      </h2>
      <div
        v-for="venue in club.venues"
        :key="`${venue.name}-${venue.address}`"
        class="card flex items-center gap-3 px-3.5 py-3"
      >
        <div class="min-w-0 flex-1">
          <div class="truncate text-sm font-semibold">
            {{ venue.name }}
          </div>
          <div class="truncate text-xs text-muted">
            {{ venue.address }}
          </div>
        </div>
        <RouteButton
          :name="venue.name"
          :address="venue.address"
        />
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ChevronRightIcon } from '@heroicons/vue/20/solid'
import type { Club, ClubTeam } from '#shared/types/vbl'

const props = defineProps<{ club: Club }>()

const websiteLabel = computed(() => props.club.website?.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''))

/** The age-group code in a team id, e.g. `HSE` or `J16`. */
const codeOf = (team: ClubTeam) => /^[A-Z]+\d+([A-Z]{3}|[A-Z]\d{2})/.exec(team.id)?.[1] ?? ''
const isYouth = (team: ClubTeam) => /^[JMG]\d{2}$/.test(codeOf(team))

// `club.teams` is already sorted: men's and women's seniors, then youth from old to young.
// Teams that are neither (e.g. wheelchair basketball) are listed with the seniors.
const seniors = computed(() => props.club.teams.filter(team => !isYouth(team)))
const youth = computed(() => props.club.teams.filter(isYouth))

/** "J16 U16 Jongens" → "U16 Jongens": the code is already in the team's short name. */
const youthLabel = (category: string) => category.replace(/^[JMG]\d{2}\s+/, '')
</script>
