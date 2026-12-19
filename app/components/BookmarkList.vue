<template>
  <ul
    role="list"
    class="divide-y divide-gray-100 overflow-hidden rounded-md bg-white shadow-xs"
  >
    <li
      v-for="item in items"
      :key="`${item.type}-${item.id}`"
      class="flex items-center gap-3 px-3 py-2"
    >
      <TeamLogo
        v-if="item.clubId"
        :club-id="item.clubId"
      />
      <span
        v-else
        class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-500"
      >
        <TrophyIcon
          class="h-4 w-4"
          aria-hidden="true"
        />
      </span>
      <NuxtLink
        :to="bookmarkPath(item)"
        class="min-w-0 flex-1 text-sm"
        @click="emit('select')"
      >
        <span class="block truncate font-medium text-gray-900">{{ item.name }}</span>
        <span class="block truncate text-gray-500">
          {{ $t(`type.${item.type}`) }}<template v-if="item.detail"> · {{ item.detail }}</template>
        </span>
      </NuxtLink>
      <slot
        name="action"
        :item="item"
      />
    </li>
  </ul>
</template>

<script setup lang="ts">
import { TrophyIcon } from '@heroicons/vue/24/outline'
import type { Bookmark } from '~/composables/useBookmarks'

defineProps<{ items: readonly Bookmark[] }>()
const emit = defineEmits<{ select: [] }>()
</script>
