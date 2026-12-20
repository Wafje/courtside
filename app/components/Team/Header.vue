<template>
  <section class="card flex flex-col gap-3 px-4 py-3.5">
    <div class="flex items-start justify-between gap-3">
      <div class="flex min-w-0 items-center gap-3">
        <TeamLogo
          :club-id="team.clubId"
          size="md"
          link
        />
        <div class="min-w-0">
          <h1 class="font-display text-[32px] leading-none font-bold">
            {{ team.shortName }}
          </h1>
          <p class="mt-1 truncate text-xs text-muted">
            {{ team.category }}<template v-if="team.poules[0]">
              ·
              <NuxtLink
                :to="poulePath(team.poules[0].id)"
                class="hover:text-ink hover:underline"
              >{{ team.poules[0].name }}</NuxtLink>
            </template>
          </p>
        </div>
      </div>
      <TeamRank
        v-if="standing"
        :standing="standing"
      />
    </div>
    <TeamForm
      :team="team"
      :matches="matches"
    />
  </section>
</template>

<script setup lang="ts">
import type { MatchSummary, Team } from '#shared/types/vbl'

const props = defineProps<{ team: Team, matches: MatchSummary[] }>()

const { data: league } = usePoule(() => props.team.poules[0]?.id)
const standing = computed(() => {
  const row = standingOf(league.value?.standings, props.team.id)
  return row && row.rank && row.played > 0 ? { ...row, rank: row.rank } : null
})
</script>
