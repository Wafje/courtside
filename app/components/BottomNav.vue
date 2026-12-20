<template>
  <nav
    :aria-label="$t('app.mainMenu')"
    class="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-card pb-[env(safe-area-inset-bottom)]"
  >
    <div class="mx-auto flex h-[60px] max-w-2xl">
      <NuxtLink
        v-for="item in items"
        :key="item.to"
        :to="item.to"
        class="no-highlights flex flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-medium"
        :class="isActive(item.to) ? 'text-accent' : 'text-muted hover:text-ink'"
        :aria-current="isActive(item.to) ? 'page' : undefined"
      >
        <component
          :is="isActive(item.to) ? item.activeIcon : item.icon"
          class="size-[22px]"
          aria-hidden="true"
        />
        {{ $t(item.label) }}
      </NuxtLink>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { HomeIcon, MagnifyingGlassIcon, StarIcon } from '@heroicons/vue/24/outline'
import { HomeIcon as HomeSolid, StarIcon as StarSolid } from '@heroicons/vue/24/solid'

const route = useRoute()

const items = [
  { to: '/', label: 'nav.home', icon: HomeIcon, activeIcon: HomeSolid },
  { to: '/search', label: 'search.label', icon: MagnifyingGlassIcon, activeIcon: MagnifyingGlassIcon },
  { to: '/favourites', label: 'favourites.title', icon: StarIcon, activeIcon: StarSolid }
]

const isActive = (path: string) => route.path === path
</script>
