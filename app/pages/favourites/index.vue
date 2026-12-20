<template>
  <div class="space-y-6">
    <section
      v-if="importItems.length || importInvalid || importDone"
      class="card px-4 py-3.5 text-sm"
    >
      <h2 class="mb-2 font-semibold">
        {{ $t('favourites.importTitle') }}
      </h2>
      <p
        v-if="importInvalid"
        class="text-muted"
      >
        {{ $t('favourites.importInvalid') }}
      </p>
      <p
        v-else-if="importDone"
        class="text-muted"
      >
        {{ $t('favourites.importDone') }}
      </p>
      <template v-else>
        <p class="mb-3 text-muted">
          {{ $t('favourites.importText', { n: importItems.length }, importItems.length) }}
        </p>
        <p
          v-if="importStatus === 'pending'"
          class="text-muted"
        >
          {{ $t('common.loading') }}
        </p>
        <template v-else-if="importBookmarks.length">
          <BookmarkList :items="importBookmarks" />
          <div class="mt-3 flex gap-2">
            <button
              type="button"
              class="h-9 rounded-full bg-ink px-4 font-semibold text-bg hover:opacity-90"
              @click="confirmImport"
            >
              {{ $t('favourites.importConfirm') }}
            </button>
            <button
              type="button"
              class="h-9 rounded-full border border-line bg-card px-4 font-semibold hover:bg-neutral"
              @click="cancelImport"
            >
              {{ $t('favourites.importCancel') }}
            </button>
          </div>
        </template>
        <ErrorState
          v-else
          @retry="refreshImport()"
        />
      </template>
    </section>

    <section
      v-for="group in groups"
      :key="group.type"
    >
      <div class="flex items-baseline justify-between">
        <h2 class="section-title">
          {{ $t(`search.${group.label}`) }}
        </h2>
        <button
          v-if="group.items.length > 1"
          type="button"
          class="mr-1 mb-2 text-[13px] font-medium text-accent hover:underline"
          :aria-pressed="sorting === group.type"
          @click="sorting = sorting === group.type ? null : group.type"
        >
          {{ sorting === group.type ? $t('favourites.sortDone') : $t('favourites.sort') }}
        </button>
      </div>
      <SortableBookmarkList
        v-if="sorting === group.type"
        :items="group.items"
      />
      <BookmarkList
        v-else
        :items="group.items"
      >
        <template #action="{ item }">
          <a
            v-if="item.type === 'team'"
            :href="vblCalendarUrl(item.id)"
            class="flex size-9 shrink-0 items-center justify-center rounded-full border border-line hover:bg-neutral"
            :title="$t('calendar.subscribeTo', { name: item.name })"
            :aria-label="$t('calendar.subscribeTo', { name: item.name })"
          >
            <CalendarDaysIcon
              class="size-[18px]"
              aria-hidden="true"
            />
          </a>
          <FavouriteButton :item="item" />
        </template>
      </BookmarkList>
      <p
        v-if="group.type === 'team' && sorting !== 'team'"
        class="mt-2 px-1 text-xs text-muted"
      >
        {{ $t('calendar.favouritesHint') }}
      </p>
    </section>
    <p
      v-if="!favourites.length"
      class="card px-4 py-6 text-center text-sm text-muted"
    >
      {{ $t('home.howTo2') }}
    </p>

    <section
      v-if="favourites.length"
      class="rounded-[14px] bg-soft px-4 py-3.5 text-sm text-soft-ink"
    >
      <h2 class="mb-1 font-semibold">
        {{ $t('favourites.shareTitle') }}
      </h2>
      <p class="mb-3">
        {{ $t('favourites.shareHint') }}
      </p>
      <div class="flex gap-2">
        <input
          :value="shareUrl"
          readonly
          :aria-label="$t('favourites.share')"
          class="h-9 min-w-0 flex-1 rounded-full border-0 bg-card px-3.5 text-xs text-ink"
          @focus="($event.target as HTMLInputElement).select()"
        >
        <button
          type="button"
          class="h-9 shrink-0 rounded-full bg-ink px-4 font-semibold text-bg hover:opacity-90"
          @click="copy(shareUrl)"
        >
          {{ copied ? $t('favourites.copied') : $t('favourites.copy') }}
        </button>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { CalendarDaysIcon } from '@heroicons/vue/24/outline'
import { useClipboard } from '@vueuse/core'
import type { Bookmark } from '~/composables/useBookmarks'

const { t } = useI18n()
usePageTitle(() => t('favourites.title'))

const route = useRoute()
const router = useRouter()
const { favourites, addAll } = useFavourites()
const groups = computed(() => ([
  { type: 'team', label: 'teams' },
  { type: 'club', label: 'clubs' },
  { type: 'poule', label: 'poules' }
] as const)
  .map(group => ({ ...group, items: favourites.value.filter(item => item.type === group.type) }))
  .filter(group => group.items.length))
const { copy, copied } = useClipboard({ legacy: true })

/** The group being reordered, if any. */
const sorting = ref<Bookmark['type'] | null>(null)

const shareUrl = computed(() =>
  `${window.location.origin}/favourites?import=${encodeURIComponent(encodeFavourites(favourites.value))}`)

// --- Import from a shared link (`?import=`) ---

const importParam = computed(() => (typeof route.query.import === 'string' ? route.query.import : ''))
const importItems = computed(() => decodeFavourites(importParam.value))
const importInvalid = computed(() => Boolean(importParam.value) && !importItems.value.length)
const importDone = ref(false)

/** The link only holds types and IDs: look up names (and logos) for each item. */
const lookup = async (item: Pick<Bookmark, 'type' | 'id'>): Promise<Bookmark | null> => {
  try {
    if (item.type === 'club') {
      return clubBookmark(await vbl.club(item.id))
    }
    if (item.type === 'team') {
      return teamBookmark(await vbl.team(item.id))
    }
    return pouleBookmark(await vbl.poule(item.id))
  }
  catch {
    return null
  }
}

const { data: importBookmarks, status: importStatus, refresh: refreshImport } = useAsyncData(
  () => `favourites-import-${importParam.value}`,
  async () => (await Promise.all(importItems.value.map(lookup))).filter((item): item is Bookmark => item !== null),
  { default: () => [] }
)

const confirmImport = () => {
  addAll(importBookmarks.value)
  importDone.value = true
  router.replace({ query: {} })
}

const cancelImport = () => router.replace({ query: {} })

watch(importParam, (value) => {
  if (value) {
    importDone.value = false
  }
})
</script>
