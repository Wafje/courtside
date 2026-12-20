<template>
  <div>
    <ErrorState
      v-if="error"
      @retry="refresh()"
    />
    <ClubOverview
      v-else-if="club"
      :club="club"
    />
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const clubId = computed(() => String(route.params.clubguid))

const { data: club, error, refresh } = await useClub(clubId)

usePageTitle(() => club.value?.name)
usePageHeader(() => ({ favourite: club.value ? clubBookmark(club.value) : null }))
useRecordVisit(() => club.value && clubBookmark(club.value))
</script>
