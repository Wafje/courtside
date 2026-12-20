<template>
  <div class="card px-4 py-6 text-center">
    <p class="text-sm text-muted">
      {{ message ?? $t('common.loadError') }}
    </p>
    <button
      type="button"
      class="mt-3 h-9 rounded-full bg-ink px-4 text-sm font-semibold text-bg"
      @click="emit('retry')"
    >
      {{ $t('common.retry') }}
    </button>
  </div>
</template>

<script setup lang="ts">
defineProps<{ message?: string }>()
const emit = defineEmits<{ retry: [] }>()
</script>
