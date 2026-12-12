<script setup lang="ts">
withDefaults(defineProps<{
  shape?: 'text' | 'circle' | 'card'
  lines?: number
}>(), {
  shape: 'text',
  lines: 1,
})
</script>

<template>
  <div v-if="shape === 'card'" class="animate-pulse rounded-xl border border-[var(--border)] p-4" aria-hidden="true">
    <div class="mb-4 aspect-[3/4] rounded-lg bg-[var(--cream)]" />
    <div class="mb-2 h-4 w-3/4 rounded bg-[var(--cream)]" />
    <div class="h-3 w-1/2 rounded bg-[var(--cream)]" />
  </div>
  <span v-else-if="shape === 'circle'" class="inline-block h-11 w-11 animate-pulse rounded-full bg-[var(--cream)]" aria-hidden="true" />
  <div v-else class="grid gap-2" aria-hidden="true">
    <span
      v-for="line in lines"
      :key="line"
      class="h-4 animate-pulse rounded bg-[var(--cream)]"
      :class="line === lines ? 'w-2/3' : 'w-full'" />
  </div>
</template>
