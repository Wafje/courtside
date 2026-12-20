<template>
  <ul
    ref="list"
    role="list"
    class="card divide-y divide-line overflow-hidden"
  >
    <li
      v-for="item in items"
      :key="`${item.type}-${item.id}`"
      class="flex items-center gap-2 bg-card pr-3.5"
    >
      <span
        data-handle
        class="flex h-14 w-10 shrink-0 cursor-grab touch-none items-center justify-center text-faint active:cursor-grabbing"
        :title="$t('favourites.drag')"
        aria-hidden="true"
      >
        <Bars3Icon class="size-5" />
      </span>
      <TeamLogo
        v-if="item.clubId"
        :club-id="item.clubId"
      />
      <div class="min-w-0 flex-1">
        <span class="block truncate text-sm font-semibold">{{ item.name }}</span>
        <span
          v-if="item.detail"
          class="block truncate text-xs text-muted"
        >{{ item.detail }}</span>
      </div>
    </li>
  </ul>
</template>

<script setup lang="ts">
import { Bars3Icon } from '@heroicons/vue/24/outline'
import { insertNodeAt, removeNode, useSortable } from '@vueuse/integrations/useSortable'
import type { SortableEvent } from 'sortablejs'
import type { Bookmark } from '~/composables/useBookmarks'

/** Favourites of one type, reorderable by dragging the handle. */
const props = defineProps<{ items: readonly Bookmark[] }>()

const { reorder } = useFavourites()

const list = useTemplateRef<HTMLElement>('list')
useSortable(list, [], {
  handle: '[data-handle]',
  animation: 150,
  // Pointer-based dragging instead of native drag and drop: the same on touch and mouse.
  forceFallback: true,
  fallbackClass: 'shadow-lg',
  onUpdate: (event: SortableEvent) => {
    if (event.oldIndex === undefined || event.newIndex === undefined || !props.items[0]) {
      return
    }
    // Sortable moved the element itself; put it back and let Vue render the new order.
    removeNode(event.item)
    insertNodeAt(event.from, event.item, event.oldIndex)
    const ids = props.items.map(item => item.id)
    ids.splice(event.newIndex, 0, ...ids.splice(event.oldIndex, 1))
    reorder(props.items[0].type, ids)
  },
})
</script>
