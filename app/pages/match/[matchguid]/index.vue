<template>
  <div class="mx-auto max-w-2xl">
    <ErrorState
      v-if="matchError"
      @retry="refreshAll"
    />
    <template v-else-if="match">
      <MatchHeader
        class="py-4"
        :match="match"
      />
      <ErrorState
        v-if="boxScoreError"
        message="Could not load the score sheet."
        @retry="refreshBoxScore()"
      />
      <template v-else>
        <h2 class="text-base font-semibold leading-7">
          Home:
        </h2>
        <MatchBoxScore :players="boxScore?.home ?? []" />
        <h2 class="text-base font-semibold leading-7">
          Away:
        </h2>
        <MatchBoxScore :players="boxScore?.away ?? []" />
      </template>
    </template>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const matchId = computed(() => String(route.params.matchguid))

// Both requests start before either is awaited.
const [
  { data: match, error: matchError, refresh: refreshMatch },
  { data: boxScore, error: boxScoreError, refresh: refreshBoxScore }
] = await Promise.all([useMatch(matchId), useBoxScore(matchId)])

const refreshAll = () => Promise.all([refreshMatch(), refreshBoxScore()])

useHead({ title: () => match.value ? `${match.value.home.name} - ${match.value.away.name}` : undefined })
</script>
