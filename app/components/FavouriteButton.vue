<template>
  <button
    type="button"
    class="no-highlights shrink-0 rounded-full p-1.5 hover:bg-black/10"
    :aria-pressed="active"
    :aria-label="active ? $t('favourites.remove') : $t('favourites.add')"
    :title="active ? $t('favourites.remove') : $t('favourites.add')"
    @click="toggle(item)"
  >
    <StarSolid
      v-if="active"
      class="h-6 w-6 text-amber-400 drop-shadow-sm"
      aria-hidden="true"
    />
    <StarOutline
      v-else
      class="h-6 w-6"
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
