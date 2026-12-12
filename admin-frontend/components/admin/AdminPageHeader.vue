<script setup lang="ts">
defineProps<{
  title: string
  description?: string
}>()
</script>

<template>
  <header class="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
    <div class="min-w-0">
      <h1 class="font-serif text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl">{{ title }}</h1>
      <p v-if="description" class="mt-1.5 max-w-3xl text-sm leading-6 text-[var(--text-muted)]">{{ description }}</p>
    </div>
    <div v-if="$slots.actions" class="flex shrink-0 flex-wrap items-center gap-2">
      <slot name="actions" />
    </div>
  </header>
</template>
