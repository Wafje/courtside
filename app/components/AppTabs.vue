<template>
  <TabGroup
    as="div"
    :selected-index="selectedIndex"
    @change="onChange"
  >
    <TabList class="flex border-b border-line">
      <Tab
        v-for="tab in tabs"
        :key="tab"
        v-slot="{ selected }"
        as="template"
      >
        <button
          :class="[
            'no-highlights h-11 flex-1 text-sm underline-offset-4 outline-hidden focus-visible:underline',
            selected ? 'font-semibold text-ink shadow-[inset_0_-2px_0_var(--c-accent-fill)]' : 'font-medium text-muted hover:text-ink',
          ]"
        >
          {{ tab }}
        </button>
      </Tab>
    </TabList>
    <TabPanels class="mt-3">
      <TabPanel
        v-for="(tab, index) in tabs"
        :key="tab"
        class="outline-hidden"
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

/** Optional `v-model`: the selected tab index. */
const selectedIndex = defineModel<number>({ default: 0 })
const onChange = (index: number) => {
  selectedIndex.value = index
}
</script>
