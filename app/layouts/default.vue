<template>
  <div>
    <NuxtPwaManifest />
    <NuxtLoadingIndicator color="#EBCD35" />
    <AppHeader />
    <div class="mx-auto max-w-7xl py-6 sm:px-6 lg:px-8">
      <div class="px-4 mt-16 sm:px-6 lg:px-8">
        <slot />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const APP_NAME = 'Koninklijke Basket Avelgem'

useHead({
  htmlAttrs: {
    class: 'h-full bg-gray-50',
  },
  // Pages set their own title; the app name is appended (or used alone).
  titleTemplate: title => (title ? `${title} · ${APP_NAME}` : APP_NAME),
})
</script>
