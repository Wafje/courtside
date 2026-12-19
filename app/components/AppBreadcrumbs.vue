<template>
  <nav
    :aria-label="$t('common.breadcrumb')"
    class="mb-3 text-sm text-gray-500"
  >
    <ol class="flex flex-wrap items-center gap-x-1">
      <li
        v-for="(item, index) in items"
        :key="index"
        class="flex items-center gap-x-1"
      >
        <span
          v-if="index > 0"
          aria-hidden="true"
        >›</span>
        <NuxtLink
          v-if="item.to"
          :to="item.to"
          class="hover:underline"
        >
          {{ item.label }}
        </NuxtLink>
        <span
          v-else
          class="text-gray-700"
          aria-current="page"
        >{{ item.label }}</span>
      </li>
    </ol>
  </nav>
</template>

<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

defineProps<{ items: Array<{ label: string, to?: RouteLocationRaw }> }>()
</script>
