<template>
  <NuxtLink
    v-if="link && clubId"
    :to="clubPath(clubId)"
    class="shrink-0"
  >
    <img
      :class="classes"
      :src="logoUrl(clubId)"
      alt=""
    >
  </NuxtLink>
  <img
    v-else
    :class="classes"
    :src="logoUrl(clubId)"
    alt=""
  >
</template>

<script setup lang="ts">
const props = defineProps<{
  clubId: string | null
  /** Link to the club page. */
  link?: boolean
  size?: 'sm' | 'lg'
}>()

const classes = computed(() => [
  'shrink-0 rounded-full bg-gray-50 ring-2 ring-white object-cover',
  props.size === 'lg' ? 'h-16 w-16' : 'h-8 w-8'
])
</script>
