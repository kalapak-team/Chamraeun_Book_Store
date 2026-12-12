<script setup lang="ts">
defineProps<{
  title: string
  description: string
}>()
</script>

<template>
  <section class="grid justify-items-center gap-3 rounded-xl border border-dashed border-[var(--border)] px-6 py-12 text-center">
    <Icon name="heroicons:book-open" class="h-10 w-10 text-[var(--gold)]" aria-hidden="true" />
    <h2 class="font-serif text-xl text-[var(--text)]">{{ title }}</h2>
    <p class="max-w-md text-sm text-[var(--text-muted)]">{{ description }}</p>
    <slot name="action" />
  </section>
</template>
