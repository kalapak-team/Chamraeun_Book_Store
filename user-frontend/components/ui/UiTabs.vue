<script setup lang="ts">
export interface UiTab {
  id: string
  label: string
}

const props = defineProps<{
  tabs: UiTab[]
  modelValue: string
}>()
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const moveTab = (currentId: string, direction: -1 | 1) => {
  if (!props.tabs.length) return
  const currentIndex = props.tabs.findIndex((tab) => tab.id === currentId)
  const nextIndex = (currentIndex + direction + props.tabs.length) % props.tabs.length
  const nextTab = props.tabs[nextIndex]
  if (!nextTab) return
  emit('update:modelValue', nextTab.id)
  nextTick(() => document.getElementById(`${nextTab.id}-tab`)?.focus())
}
</script>

<template>
  <div class="border-b border-[var(--border)]">
    <div class="flex gap-2 overflow-x-auto" role="tablist">
      <button
        v-for="tab in tabs"
        :id="`${tab.id}-tab`"
        :key="tab.id"
        type="button"
        role="tab"
        :aria-selected="modelValue === tab.id"
        :aria-controls="`${tab.id}-panel`"
        :tabindex="modelValue === tab.id ? 0 : -1"
        class="min-h-11 shrink-0 border-b-2 px-3 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
        :class="modelValue === tab.id ? 'border-[var(--gold)] text-[var(--text)]' : 'border-transparent text-[var(--text-muted)]'"
        @click="emit('update:modelValue', tab.id)"
        @keydown.left.prevent="moveTab(tab.id, -1)"
        @keydown.right.prevent="moveTab(tab.id, 1)"
      >
        {{ tab.label }}
      </button>
    </div>
  </div>
</template>
