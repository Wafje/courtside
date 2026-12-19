<template>
  <TabGroup as="div">
    <TabList class="flex space-x-1 rounded-xl bg-green-900/20 p-1">
      <Tab
        v-for="tab in tabs"
        :key="tab"
        v-slot="{ selected }"
        as="template"
      >
        <button
          :class="[
            'no-highlights w-full rounded-lg py-2.5 text-sm font-medium leading-5 outline-hidden',
            selected
              ? 'bg-white text-green-700 shadow-sm'
              : 'text-green-100 hover:bg-white/[0.12] hover:text-white',
          ]"
        >
          {{ tab }}
        </button>
      </Tab>
    </TabList>
    <TabPanels class="mt-2">
      <TabPanel
        v-for="(tab, index) in tabs"
        :key="tab"
      >
        <slot :name="`tab-${index}`" />
      </TabPanel>
    </TabPanels>
  </TabGroup>
</template>

<script setup lang="ts">
import { TabGroup, TabList, Tab, TabPanels, TabPanel } from '@headlessui/vue'

/** Tab labels; the content of tab N goes in slot `tab-N`. */
defineProps<{ tabs: string[] }>()
</script>
