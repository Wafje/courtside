<template>
  <div class="py-8 text-center">
    <p class="text-gray-700">
      {{ message ?? 'Could not load the data from Basketbal Vlaanderen.' }}
    </p>
    <button
      type="button"
      class="mt-3 rounded-md bg-white px-3 py-2 text-sm font-semibold text-yellow-700 shadow-sm hover:bg-yellow-50"
      @click="emit('retry')"
    >
      Try again
    </button>
  </div>
</template>

<script setup lang="ts">
defineProps<{ message?: string }>()
const emit = defineEmits<{ retry: [] }>()
</script>
