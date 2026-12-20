<template>
  <TabGroup
    as="div"
    :selected-index="selectedIndex"
    @change="onChange"
  >
    <!-- With `sticky`, the header slot and the tab bar stay below the app header while the panel scrolls. -->
    <div
      v-if="sticky"
      ref="start"
    />
    <div
      :class="sticky ? 'sticky top-(--app-header-h) z-10 -mx-4 -mt-2 bg-bg px-4 pt-2' : ''"
      :data-sticky-top="sticky ? '' : undefined"
    >
      <slot name="header" />
      <TabList
        class="flex border-b border-line"
        :class="$slots.header ? 'mt-3' : ''"
      >
        <Tab
          v-for="tab in tabs"
          :key="tab"
          v-slot="{ selected }"
          as="template"
        >
          <button
            :class="[
              'no-highlights h-11 flex-1 text-sm outline-hidden',
              selected ? 'font-semibold text-ink shadow-[inset_0_-2px_0_var(--c-accent-fill)]' : 'font-medium text-muted hover:text-ink',
            ]"
          >
            {{ tab }}
          </button>
        </Tab>
      </TabList>
    </div>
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

/** Optional `v-model`: the selected tab index. */
const selectedIndex = defineModel<number>({ default: 0 })
const props = defineProps<{
  /** Tab labels; the content of tab N goes in slot `tab-N`. Slot `header` goes above the tab bar. */
  tabs: string[]
  /** Keep the header slot and the tab bar on screen while the page scrolls. */
  sticky?: boolean
}>()

/** Marks where the sticky part starts (its own position changes once it sticks). */
const start = useTemplateRef<HTMLElement>('start')

const onChange = (index: number) => {
  // With a sticky header, a scrolled page would show the new tab somewhere in its middle (or
  // past its end): start it right below the tab bar instead. A match list then scrolls on itself.
  if (props.sticky && start.value) {
    const headerHeight = document.querySelector('header')?.offsetHeight ?? 56
    // The sticky part has an 8px top padding pulled up by -mt-2.
    const top = start.value.getBoundingClientRect().top + window.scrollY - headerHeight - 8
    if (window.scrollY > top) {
      window.scrollTo({ top, behavior: 'instant' })
    }
  }
  selectedIndex.value = index
}
</script>
