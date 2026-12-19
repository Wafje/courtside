<template>
  <span
    class="inline-flex h-5 w-5 items-center justify-center rounded text-xs font-bold text-white"
    :class="{ W: 'bg-green-600', D: 'bg-gray-500', L: 'bg-red-600' }[result]"
    :title="$t(`result.long.${result}`)"
  >
    {{ $t(`result.short.${result}`) }}
  </span>
</template>

<script setup lang="ts">
import type { Result } from '~/utils/vbl'

defineProps<{ result: Result }>()
</script>
