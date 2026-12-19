<template>
  <div>
    <label
      :for="inputId"
      class="sr-only"
    >{{ $t('search.label') }}</label>
    <div class="relative">
      <MagnifyingGlassIcon
        class="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
        aria-hidden="true"
      />
      <input
        :id="inputId"
        ref="input"
        v-model="query"
        type="search"
        enterkeyhint="search"
        autocomplete="off"
        :placeholder="$t('search.placeholder')"
        class="block w-full rounded-md border-0 bg-white py-2.5 pl-10 pr-3 text-base text-gray-900 shadow-xs ring-1 ring-gray-200 placeholder:text-gray-400 focus:ring-2 focus:ring-orange-500 focus:outline-hidden"
      >
    </div>

    <div
      v-if="trimmed"
      class="mt-3"
      aria-live="polite"
    >
      <p
        v-if="trimmed.length < MIN_LENGTH"
        class="text-sm text-gray-500"
      >
        {{ $t('search.minLength') }}
      </p>
      <p
        v-else-if="status === 'error'"
        class="text-sm text-gray-500"
      >
        {{ $t('search.error') }}
      </p>
      <p
        v-else-if="status === 'pending' && !results.length"
        class="text-sm text-gray-500"
      >
        {{ $t('common.loading') }}
      </p>
      <p
        v-else-if="status === 'success' && !results.length"
        class="text-sm text-gray-500"
      >
        {{ $t('search.noResults', { q: debounced.trim() }) }}
      </p>
      <section
        v-for="group in groups"
        :key="group.type"
        class="mb-4"
      >
        <h2 class="mb-2 text-sm font-medium text-gray-500">
          {{ group.label }}
        </h2>
        <BookmarkList
          :items="group.items"
          @select="emit('select')"
        >
          <template #action="{ item }">
            <FavouriteButton
              class="text-gray-400"
              :item="item"
            />
          </template>
        </BookmarkList>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { MagnifyingGlassIcon } from '@heroicons/vue/24/outline'
import { refDebounced } from '@vueuse/core'
import type { SearchResult } from '#shared/types/vbl'
import type { Bookmark } from '~/composables/useBookmarks'

const props = defineProps<{ autofocus?: boolean }>()
const emit = defineEmits<{ select: [] }>()

const MIN_LENGTH = 3
/** Per group; VBL returns up to a few hundred hits for common words. */
const MAX_PER_GROUP = 20

const { t } = useI18n()
const inputId = useId()
const input = useTemplateRef<HTMLInputElement>('input')
const query = ref('')
const debounced = refDebounced(query, 300)
const trimmed = computed(() => query.value.trim())

const results = ref<SearchResult[]>([])
const status = ref<'idle' | 'pending' | 'success' | 'error'>('idle')

watch(debounced, async (value) => {
  const q = value.trim()
  if (q.length < MIN_LENGTH) {
    results.value = []
    status.value = 'idle'
    return
  }
  status.value = 'pending'
  try {
    const hits = await $fetch<SearchResult[]>('/api/vbl/search', { query: { q } })
    // Ignore answers to queries the user has typed past.
    if (debounced.value.trim() === q) {
      results.value = hits
      status.value = 'success'
    }
  }
  catch {
    if (debounced.value.trim() === q) {
      results.value = []
      status.value = 'error'
    }
  }
})

const toBookmark = (hit: SearchResult): Bookmark => ({
  type: hit.type,
  id: hit.id,
  name: hit.name,
  clubId: hit.clubId,
  detail: hit.category,
})

const groups = computed(() => (['club', 'team', 'poule'] as const)
  .map(type => ({
    type,
    label: t(`search.${type === 'club' ? 'clubs' : type === 'team' ? 'teams' : 'poules'}`),
    items: results.value.filter(hit => hit.type === type).slice(0, MAX_PER_GROUP).map(toBookmark),
  }))
  .filter(group => group.items.length))

onMounted(() => {
  if (props.autofocus) {
    input.value?.focus()
  }
})
</script>
