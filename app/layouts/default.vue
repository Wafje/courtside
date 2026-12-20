<template>
  <div class="flex min-h-dvh flex-col font-sans">
    <NuxtPwaManifest />
    <NuxtLoadingIndicator :color="APP_COLOUR" />
    <AppHeader />
    <main class="mx-auto w-full max-w-2xl flex-1 px-4 pt-2 pb-6">
      <slot />
    </main>
    <footer class="px-4 pb-[calc(84px+env(safe-area-inset-bottom))] text-center text-xs text-faint">
      {{ APP_NAME }} · {{ $t('app.unofficial') }}
    </footer>
    <BottomNav />
  </div>
</template>

<script setup lang="ts">
const { locale, locales } = useI18n()

useHead({
  htmlAttrs: {
    lang: () => locales.value.find(l => l.code === locale.value)?.language ?? locale.value,
  },
  // Pages set their own title; the app name is appended (or used alone).
  titleTemplate: title => (title ? `${title} · ${APP_NAME}` : APP_NAME),
})
</script>
