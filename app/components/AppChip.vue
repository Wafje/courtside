<template>
  <component
    :is="to ? NuxtLink : 'button'"
    :to="to"
    :type="to ? undefined : 'button'"
    :aria-pressed="to ? undefined : active"
    :aria-current="to && active ? 'page' : undefined"
    class="no-highlights inline-flex h-8 shrink-0 items-center gap-1 rounded-full px-3 text-[13px] whitespace-nowrap"
    :class="active ? 'bg-ink font-semibold text-bg' : 'border border-line bg-card text-ink hover:bg-neutral'"
  >
    <slot />
  </component>
</template>

<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

const NuxtLink = resolveComponent('NuxtLink')

/** A filter chip (button), or with `to` a link styled the same way. */
defineProps<{ active?: boolean, to?: RouteLocationRaw }>()
</script>
