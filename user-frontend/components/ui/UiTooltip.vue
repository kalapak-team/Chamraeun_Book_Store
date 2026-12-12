<script setup lang="ts">
defineProps<{
  id: string
  text: string
}>()
const visible = ref(false)
</script>

<template>
  <span
    class="relative inline-flex"
    tabindex="0"
    :aria-describedby="visible ? id : undefined"
    @mouseenter="visible = true"
    @mouseleave="visible = false"
    @focus="visible = true"
    @blur="visible = false"
  >
    <slot />
    <span
      v-if="visible"
      :id="id"
      role="tooltip"
      class="absolute bottom-full left-1/2 z-20 mb-2 w-max max-w-56 -translate-x-1/2 rounded-md bg-[var(--text)] px-3 py-2 text-xs text-[var(--page-bg)] shadow-md"
    >
      {{ text }}
    </span>
  </span>
</template>
