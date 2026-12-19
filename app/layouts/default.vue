<template>
  <div class="flex min-h-screen flex-col">
    <NuxtPwaManifest />
    <NuxtLoadingIndicator :color="APP_COLOUR" />
    <AppHeader />
    <main class="mx-auto w-full max-w-7xl flex-1 py-6 sm:px-6 lg:px-8">
      <div class="px-4 mt-16 sm:px-6 lg:px-8">
        <slot />
      </div>
    </main>
    <footer class="px-4 pb-6 text-center text-xs text-gray-400">
      {{ APP_NAME }} · {{ $t('app.unofficial') }}
    </footer>
  </div>
</template>

<script setup lang="ts">
const { locale, locales } = useI18n()

useHead({
  htmlAttrs: {
    class: 'h-full bg-gray-50',
    lang: () => locales.value.find(l => l.code === locale.value)?.language ?? locale.value,
  },
  // Pages set their own title; the app name is appended (or used alone).
  titleTemplate: title => (title ? `${title} · ${APP_NAME}` : APP_NAME),
})
</script>
