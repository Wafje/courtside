<template>
  <ul
    role="list"
    class="card divide-y divide-line overflow-hidden"
  >
    <li
      v-for="item in items"
      :key="`${item.type}-${item.id}`"
      class="flex items-center gap-3 pr-1 pl-3.5"
    >
      <TeamLogo
        v-if="item.clubId"
        :club-id="item.clubId"
      />
      <span
        v-else
        class="flex size-8 shrink-0 items-center justify-center rounded-full bg-neutral text-muted"
      >
        <TrophyIcon
          class="size-4"
          aria-hidden="true"
        />
      </span>
      <NuxtLink
        :to="bookmarkPath(item)"
        class="min-w-0 flex-1 py-2.5"
        @click="emit('select')"
      >
        <span class="block truncate text-sm font-semibold">
          <template
            v-for="(part, index) in highlightParts(item.name)"
            :key="index"
          >
            <mark
              v-if="part.match"
              class="rounded-sm bg-soft text-soft-ink"
            >{{ part.text }}</mark>
            <template v-else>{{ part.text }}</template>
          </template>
        </span>
        <span class="block truncate text-xs text-muted">
          {{ $t(`type.${item.type}`) }}<template v-if="item.detail"> · {{ item.detail }}</template>
        </span>
      </NuxtLink>
      <slot
        name="action"
        :item="item"
      />
    </li>
  </ul>
</template>

<script setup lang="ts">
import { TrophyIcon } from '@heroicons/vue/24/outline'
import type { Bookmark } from '~/composables/useBookmarks'

const props = defineProps<{
  items: readonly Bookmark[]
  /** Text to mark in the names (the search query). */
  highlight?: string
}>()
const emit = defineEmits<{ select: [] }>()

/** The name split around case-insensitive occurrences of `highlight`. */
const highlightParts = (name: string) => {
  const needle = props.highlight?.trim().toLowerCase()
  if (!needle) {
    return [{ text: name, match: false }]
  }
  const parts: Array<{ text: string, match: boolean }> = []
  const lower = name.toLowerCase()
  let start = 0
  for (let at = lower.indexOf(needle); at !== -1; at = lower.indexOf(needle, start)) {
    if (at > start) {
      parts.push({ text: name.slice(start, at), match: false })
    }
    parts.push({ text: name.slice(at, at + needle.length), match: true })
    start = at + needle.length
  }
  if (start < name.length) {
    parts.push({ text: name.slice(start), match: false })
  }
  return parts
}
</script>
