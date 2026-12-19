<template>
  <div class="mx-auto max-w-2xl">
    <TabGroup>
      <TabList class="flex space-x-1 rounded-xl bg-green-900/20 p-1">
        <Tab
          v-for="category in categories"
          :key="category"
          v-slot="{ selected }"
          as="template"
        >
          <button
            :class="[
              'no-highlights',
              'w-full rounded-lg py-2.5 text-sm font-medium leading-5',
              'outline-hidden',
              selected
                ? 'bg-white text-green-700 shadow-sm'
                : 'text-green-100 hover:bg-white/[0.12] hover:text-white',
            ]"
          >
            {{ category }}
          </button>
        </Tab>
      </TabList>
      <TabPanels class="mt-2">
        <TabPanel>
          <TeamMatches :teamguid="teamId" />
        </TabPanel>
        <TabPanel>
          <TeamRanking :teamguid="teamId" />
        </TabPanel>
      </TabPanels>
    </TabGroup>
  </div>
</template>

<script setup lang="ts">
import { TabGroup, TabList, Tab, TabPanels, TabPanel } from '@headlessui/vue'

const route = useRoute()
const teamId = computed(() => String(route.params.teamguid))

const categories = ['Matches', 'Ranking']

// Shares its request with the Ranking tab (same key).
const { data: team } = await useTeam(teamId)
useHead({ title: () => team.value?.name })
</script>
