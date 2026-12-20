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
      loading="lazy"
    >
  </NuxtLink>
  <img
    v-else
    :class="classes"
    :src="logoUrl(clubId)"
    alt=""
    loading="lazy"
  >
</template>

<script setup lang="ts">
const props = defineProps<{
  clubId: string | null
  /** Link to the club page. */
  link?: boolean
  size?: 'xs' | 'sm' | 'md' | 'lg'
}>()

const classes = computed(() => [
  'shrink-0 rounded-full bg-white object-cover ring-1 ring-line',
  { xs: 'size-6', sm: 'size-8', md: 'size-10', lg: 'size-14' }[props.size ?? 'sm']
])
</script>
