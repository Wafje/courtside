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
              'no_highlights',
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
          <TeamMatches :teamguid="route.params.teamguid" />
        </TabPanel>
        <TabPanel>
          <TeamRanking :teamguid="route.params.teamguid" />
        </TabPanel>
      </TabPanels>
    </TabGroup>
  </div>
</template>

<script setup>
import { TabGroup, TabList, Tab, TabPanels, TabPanel } from '@headlessui/vue'

const route = useRoute()

const categories = ['Matches', 'Ranking']
</script>

<style>
.no_highlights{
      -webkit-tap-highlight-color: transparent;
      -webkit-touch-callout: none;
      -webkit-user-select: none;
      -khtml-user-select: none;
      -moz-user-select: none;
      -ms-user-select: none;
      user-select: none;
    }
</style>
