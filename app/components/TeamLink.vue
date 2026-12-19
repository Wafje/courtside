<template>
  <NuxtLink
    :to="teamPath(team.id)"
    class="hover:underline"
  >
    {{ label ?? team.name }}
  </NuxtLink>
</template>

<script setup lang="ts">
import type { TeamRef } from '#shared/types/vbl'

defineProps<{
  team: Pick<TeamRef, 'id' | 'name'>
  /** Text to show instead of the team name. */
  label?: string
}>()
</script>
