<template>
  <div>
    <AppSearch autofocus />
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n()
usePageTitle(() => t('search.label'))
</script>
