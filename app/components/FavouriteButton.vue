<template>
  <button
    type="button"
    class="no-highlights flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-neutral"
    :class="active ? 'text-accent-fill' : 'text-muted'"
    :aria-pressed="active"
    :aria-label="active ? $t('favourites.remove') : $t('favourites.add')"
    :title="active ? $t('favourites.remove') : $t('favourites.add')"
    @click.prevent.stop="toggle(item)"
  >
    <StarSolid
      v-if="active"
      class="size-[22px]"
      aria-hidden="true"
    />
    <StarOutline
      v-else
      class="size-[22px]"
      aria-hidden="true"
    />
  </button>
</template>

<script setup lang="ts">
import { StarIcon as StarOutline } from '@heroicons/vue/24/outline'
import { StarIcon as StarSolid } from '@heroicons/vue/24/solid'
import type { Bookmark } from '~/composables/useBookmarks'

const props = defineProps<{ item: Bookmark }>()

const { isFavourite, toggle } = useFavourites()
const active = computed(() => isFavourite(props.item))
</script>
