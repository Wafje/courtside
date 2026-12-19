<template>
  <img
    class="h-8 w-8 rounded-full bg-gray-50 ring-2 ring-white object-cover"
    :src="logoUrl(clubId)"
    alt=""
  >
</template>

<script setup lang="ts">
defineProps<{ clubId: string | null }>()
</script>
