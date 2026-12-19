<template>
  <ErrorState
    v-if="error"
    @retry="refresh()"
  />
  <ul
    v-else
    role="list"
    class="divide-y divide-gray-100"
  >
    <li
      v-for="match in matches"
      :key="match.id"
    >
      <MatchCard :match="match" />
    </li>
  </ul>
</template>

<script setup lang="ts">
const props = defineProps<{ teamguid: string }>()

const { data: matches, error, refresh } = await useTeamMatches(() => props.teamguid)
</script>
