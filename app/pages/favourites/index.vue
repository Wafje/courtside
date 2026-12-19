<template>
  <div class="mx-auto max-w-2xl space-y-6">
    <section
      v-if="importItems.length || importInvalid || importDone"
      class="rounded-md bg-white px-4 py-3 text-sm shadow-xs"
    >
      <h2 class="mb-2 font-medium text-gray-900">
        {{ $t('favourites.importTitle') }}
      </h2>
      <p
        v-if="importInvalid"
        class="text-gray-600"
      >
        {{ $t('favourites.importInvalid') }}
      </p>
      <p
        v-else-if="importDone"
        class="text-gray-600"
      >
        {{ $t('favourites.importDone') }}
      </p>
      <template v-else>
        <p class="mb-3 text-gray-600">
          {{ $t('favourites.importText', { n: importItems.length }, importItems.length) }}
        </p>
        <p
          v-if="importStatus === 'pending'"
          class="text-gray-500"
        >
          {{ $t('common.loading') }}
        </p>
        <template v-else-if="importBookmarks.length">
          <BookmarkList :items="importBookmarks" />
          <div class="mt-3 flex gap-2">
            <button
              type="button"
              class="rounded-md bg-orange-600 px-3 py-2 font-semibold text-white hover:bg-orange-500"
              @click="confirmImport"
            >
              {{ $t('favourites.importConfirm') }}
            </button>
            <button
              type="button"
              class="rounded-md bg-white px-3 py-2 font-semibold text-gray-700 ring-1 ring-gray-200 hover:bg-gray-50"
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

    <section v-if="favourites.length">
      <BookmarkList :items="favourites">
        <template #action="{ item }">
          <FavouriteButton
            class="text-gray-400"
            :item="item"
          />
        </template>
      </BookmarkList>
    </section>
    <p
      v-else
      class="text-sm text-gray-500"
    >
      {{ $t('home.howTo2') }}
    </p>

    <section
      v-if="favouriteTeams.length"
      class="rounded-md bg-white px-4 py-3 text-sm shadow-xs"
    >
      <h2 class="mb-1 font-medium text-gray-900">
        {{ $t('calendar.favouritesTitle') }}
      </h2>
      <p class="mb-3 text-gray-600">
        {{ $t('calendar.favouritesHint') }}
      </p>
      <ul
        role="list"
        class="divide-y divide-gray-100"
      >
        <li
          v-for="team in favouriteTeams"
          :key="team.id"
          class="flex flex-wrap items-center justify-between gap-2 py-2"
        >
          <span class="min-w-0 truncate">{{ team.name }}</span>
          <CalendarLinks :team-id="team.id" />
        </li>
      </ul>
    </section>

    <section
      v-if="favourites.length"
      class="rounded-md bg-white px-4 py-3 text-sm shadow-xs"
    >
      <h2 class="mb-1 font-medium text-gray-900">
        {{ $t('favourites.share') }}
      </h2>
      <p class="mb-3 text-gray-600">
        {{ $t('favourites.shareHint') }}
      </p>
      <div class="flex gap-2">
        <input
          :value="shareUrl"
          readonly
          :aria-label="$t('favourites.share')"
          class="min-w-0 flex-1 rounded-md border-0 bg-gray-50 px-3 py-2 text-xs text-gray-700 ring-1 ring-gray-200"
          @focus="($event.target as HTMLInputElement).select()"
        >
        <button
          type="button"
          class="shrink-0 rounded-md bg-orange-600 px-3 py-2 font-semibold text-white hover:bg-orange-500"
          @click="copy(shareUrl)"
        >
          {{ copied ? $t('favourites.copied') : $t('favourites.copy') }}
        </button>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { useClipboard } from '@vueuse/core'
import type { Club, Poule, Team } from '#shared/types/vbl'
import type { Bookmark } from '~/composables/useBookmarks'

const { t } = useI18n()
usePageTitle(() => t('favourites.title'))

const route = useRoute()
const router = useRouter()
const { favourites, addAll } = useFavourites()
const favouriteTeams = computed(() => favourites.value.filter(item => item.type === 'team'))
const { copy, copied } = useClipboard({ legacy: true })

const shareUrl = computed(() =>
  `${window.location.origin}/favourites?import=${encodeURIComponent(encodeFavourites(favourites.value))}`)

// --- Import from a shared link (`?import=`) ---

const importParam = computed(() => (typeof route.query.import === 'string' ? route.query.import : ''))
const importItems = computed(() => decodeFavourites(importParam.value))
const importInvalid = computed(() => Boolean(importParam.value) && !importItems.value.length)
const importDone = ref(false)

/** The link only holds types and IDs: look up names (and logos) for each item. */
const lookup = async (item: Pick<Bookmark, 'type' | 'id'>): Promise<Bookmark | null> => {
  const url = `/api/vbl/${item.type === 'club' ? 'clubs' : item.type === 'team' ? 'teams' : 'poules'}/${encodeGuid(item.id)}`
  try {
    if (item.type === 'club') {
      return clubBookmark(await $fetch<Club>(url))
    }
    if (item.type === 'team') {
      return teamBookmark(await $fetch<Team>(url))
    }
    return pouleBookmark(await $fetch<Poule>(url))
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
