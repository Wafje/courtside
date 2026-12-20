<template>
  <span
    class="inline-flex shrink-0 items-center justify-center font-bold"
    :class="[
      result === 'W' ? 'bg-soft text-soft-ink' : 'bg-neutral text-muted',
      size === 'md' ? 'size-[30px] rounded-lg text-sm' : 'size-[22px] rounded-md text-xs',
    ]"
    :title="$t(`result.long.${result}`)"
  >
    {{ $t(`result.short.${result}`) }}
  </span>
</template>

<script setup lang="ts">
import type { Result } from '~/utils/vbl'

defineProps<{ result: Result, size?: 'sm' | 'md' }>()
</script>
