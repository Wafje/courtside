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
// Koninklijke Basket Avelgem. Phase 4 replaces this with favourites and search.
const CLUB_ID = 'BVBL1441'

const { data: club, error, refresh } = await useClub(CLUB_ID)
</script>
