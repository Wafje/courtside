<template>
  <header class="sticky top-0 z-20 bg-bg/90 pt-[env(safe-area-inset-top)] backdrop-blur-md">
    <div class="mx-auto flex h-14 max-w-2xl items-center gap-1 px-1.5">
      <!-- Home, Zoeken and Favorieten are top-level (bottom navigation): logo or title, no back button. -->
      <template v-if="topLevel">
        <NuxtLink
          to="/"
          class="flex min-w-0 flex-1 items-center gap-2 pl-3"
        >
          <AppLogo class="size-[26px] shrink-0" />
          <span class="truncate font-display text-[25px] font-bold leading-none">
            {{ topLevel === 'home' ? APP_NAME : $t(topLevel === 'search' ? 'search.label' : 'favourites.title') }}
          </span>
        </NuxtLink>
        <NuxtLink
          v-if="topLevel === 'home'"
          to="/search"
          class="no-highlights card mr-1.5 flex size-11 shrink-0 items-center justify-center rounded-full!"
          :aria-label="$t('search.label')"
        >
          <MagnifyingGlassIcon
            class="size-5"
            aria-hidden="true"
          />
        </NuxtLink>
      </template>

      <template v-else>
        <button
          type="button"
          class="no-highlights flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-neutral"
          :aria-label="$t('app.back')"
          @click="back"
        >
          <ChevronLeftIcon
            class="size-6"
            aria-hidden="true"
          />
        </button>
        <div class="min-w-0 flex-1 text-center">
          <NuxtLink
            v-if="header.context"
            :to="header.context.to"
            class="block truncate text-sm font-medium text-muted hover:text-ink"
          >
            {{ header.context.label }}
          </NuxtLink>
        </div>
        <FavouriteButton
          v-if="header.favourite"
          :item="header.favourite"
        />
        <span
          v-else
          class="size-11 shrink-0"
          aria-hidden="true"
        />
      </template>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ChevronLeftIcon, MagnifyingGlassIcon } from '@heroicons/vue/24/outline'

const route = useRoute()
const router = useRouter()
const header = useCurrentPageHeader()

const topLevel = computed(() => ({ '/': 'home', '/search': 'search', '/favourites': 'favourites' } as const)[route.path] ?? null)

/** Back within the app when there is history; from a shared link, go home instead. */
const back = () => {
  if (window.history.state?.back) {
    router.back()
  }
  else {
    router.push('/')
  }
}
</script>
