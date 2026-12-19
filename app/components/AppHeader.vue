<template>
  <header class="fixed inset-x-0 top-0 z-10 bg-[#212529]">
    <div class="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:px-6 lg:px-8">
      <button
        v-if="!isHome"
        type="button"
        class="no-highlights -ml-2 shrink-0 rounded-md p-2 text-white hover:bg-white/10"
        :aria-label="$t('app.back')"
        @click="back"
      >
        <ArrowLeftIcon
          class="h-6 w-6"
          aria-hidden="true"
        />
      </button>
      <span
        v-else
        class="w-10 shrink-0"
        aria-hidden="true"
      />
      <NuxtLink
        to="/"
        class="min-w-0 flex-1 truncate text-center font-anton text-2xl uppercase text-white sm:text-3xl"
      >
        {{ isHome ? APP_NAME : (title ?? APP_NAME) }}
      </NuxtLink>
      <NuxtLink
        v-if="route.path !== '/search'"
        to="/search"
        class="no-highlights -mr-2 shrink-0 rounded-md p-2 text-white hover:bg-white/10"
        :aria-label="$t('search.label')"
      >
        <MagnifyingGlassIcon
          class="h-6 w-6"
          aria-hidden="true"
        />
      </NuxtLink>
      <span
        v-else
        class="w-10 shrink-0"
        aria-hidden="true"
      />
    </div>
  </header>
</template>

<script setup lang="ts">
import { ArrowLeftIcon, MagnifyingGlassIcon } from '@heroicons/vue/24/outline'

const route = useRoute()
const router = useRouter()
const title = useHeaderTitle()

const isHome = computed(() => route.path === '/')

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
