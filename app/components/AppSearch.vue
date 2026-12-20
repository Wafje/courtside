<template>
  <div>
    <label
      :for="inputId"
      class="sr-only"
    >{{ $t('search.label') }}</label>
    <div class="relative">
      <MagnifyingGlassIcon
        class="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-muted"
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
        class="card block h-12 w-full rounded-full! border-0 pr-4 pl-11 text-base text-ink placeholder:text-faint focus:outline-2 focus:outline-offset-0 focus:outline-accent-fill"
      >
    </div>

    <div
      v-if="trimmed"
      class="mt-3"
      aria-live="polite"
    >
      <p
        v-if="trimmed.length < MIN_LENGTH"
        class="px-1 text-sm text-muted"
      >
        {{ $t('search.minLength') }}
      </p>
      <p
        v-else-if="status === 'error'"
        class="px-1 text-sm text-muted"
      >
        {{ $t('search.error') }}
      </p>
      <p
        v-else-if="status === 'pending' && !results.length"
        class="px-1 text-sm text-muted"
      >
        {{ $t('common.loading') }}
      </p>
      <p
        v-else-if="status === 'success' && !results.length"
        class="px-1 text-sm text-muted"
      >
        {{ $t('search.noResults', { q: debounced.trim() }) }}
      </p>

      <template v-if="results.length">
        <div class="-mx-4 mb-3 flex gap-1.5 overflow-x-auto px-4 pb-1">
          <AppChip
            :active="filter === 'all'"
            @click="filter = 'all'"
          >
            {{ $t('competition.all') }} · {{ results.length }}
          </AppChip>
          <AppChip
            v-for="group in allGroups"
            :key="group.type"
            :active="filter === group.type"
            @click="filter = group.type"
          >
            {{ group.label }} · {{ group.count }}
          </AppChip>
        </div>
        <section
          v-for="group in shownGroups"
          :key="group.type"
          class="mb-4"
        >
          <h2
            v-if="filter === 'all'"
            class="section-title"
          >
            {{ group.label }}
          </h2>
          <BookmarkList
            :items="group.items"
            :highlight="debounced"
            @select="emit('select')"
          >
            <template #action="{ item }">
              <FavouriteButton :item="item" />
            </template>
          </BookmarkList>
        </section>
      </template>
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
const filter = ref<'all' | SearchResult['type']>('all')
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
    const hits = await vbl.search(q)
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

const allGroups = computed(() => (['club', 'team', 'poule'] as const)
  .map((type) => {
    const hits = results.value.filter(hit => hit.type === type)
    return {
      type,
      label: t(`search.${type === 'club' ? 'clubs' : type === 'team' ? 'teams' : 'poules'}`),
      count: hits.length,
      items: hits.slice(0, MAX_PER_GROUP).map(toBookmark),
    }
  })
  .filter(group => group.count))

const shownGroups = computed(() =>
  allGroups.value.filter(group => filter.value === 'all' || group.type === filter.value))

// A new search shows everything again.
watch(results, () => {
  filter.value = 'all'
})

onMounted(() => {
  if (props.autofocus) {
    input.value?.focus()
  }
})
</script>
