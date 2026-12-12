<script setup lang="ts">
import RatingStars from '~/components/ui/RatingStars.vue'

defineProps<{
  title: string
  body: string
  author: string
  meta: string
  rating: number
}>()
</script>

<template>
  <article class="grid gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
    <RatingStars :rating="rating" />
    <h3 class="font-serif text-lg text-[var(--text)]">{{ title }}</h3>
    <p class="text-sm leading-6 text-[var(--text-muted)]">{{ body }}</p>
    <footer class="flex items-center justify-between gap-3 border-t border-[var(--border)] pt-3 text-xs">
      <span class="font-semibold text-[var(--text)]">{{ author }}</span>
      <span class="text-[var(--text-muted)]">{{ meta }}</span>
    </footer>
  </article>
</template>
