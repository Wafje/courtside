<template>
  <ErrorState
    v-if="error"
    :message="$t('match.listError')"
    @retry="refresh()"
  />
  <p
    v-else-if="status === 'pending'"
    class="py-8 text-center font-thin"
  >
    {{ $t('match.loadingList') }}
  </p>
  <MatchList
    v-else
    :matches="data ?? []"
    auto-scroll
  />
</template>

<script setup lang="ts">
/**
 * All matches of a poule. Needs one request per team in the poule, so it is only
 * loaded when the Matches tab is opened (tab panels mount when selected).
 */
const props = defineProps<{ pouleId: string }>()

const { data, error, status, refresh } = usePouleMatches(() => props.pouleId)
</script>
