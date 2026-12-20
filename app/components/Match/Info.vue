<template>
  <dl class="card divide-y divide-line text-sm">
    <div class="px-4 py-3">
      <dt class="text-xs text-muted">
        {{ $t('match.when') }}
      </dt>
      <dd class="font-semibold">
        {{ formatMatchDate(match.date, match.time) }}
      </dd>
    </div>
    <div class="px-4 py-3">
      <dt class="text-xs text-muted">
        {{ $t('match.poule') }}
      </dt>
      <dd>
        <NuxtLink
          :to="poulePath(match.poule.id)"
          class="font-semibold hover:underline"
        >
          {{ match.poule.name }}
        </NuxtLink>
      </dd>
    </div>
    <div
      v-if="match.venue"
      class="flex items-center gap-3 px-4 py-3"
    >
      <div class="min-w-0 flex-1">
        <dt class="text-xs text-muted">
          {{ $t('match.venue') }}
        </dt>
        <dd>
          <span class="block font-semibold">{{ match.venue.name }}</span>
          <span class="block text-xs text-muted">{{ match.venue.address }}</span>
        </dd>
      </div>
      <RouteButton
        :name="match.venue.name"
        :address="match.venue.address"
      />
    </div>
    <div
      v-if="match.referees.length"
      class="px-4 py-3"
    >
      <dt class="text-xs text-muted">
        {{ $t('match.referees') }}
      </dt>
      <dd>{{ match.referees.join(', ') }}</dd>
    </div>
  </dl>
</template>

<script setup lang="ts">
import type { Match } from '#shared/types/vbl'

defineProps<{ match: Match }>()
</script>
