<script setup lang="ts">
import UiAvatar from '~/components/ui/UiAvatar.vue'

defineProps<{
  name: string
  bio: string
  imageUrl?: string
  bookCountLabel: string
  href: string
}>()
</script>

<template>
  <NuxtLink
    :to="href"
    class="group grid justify-items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 text-center transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
  >
    <img v-if="imageUrl" :src="imageUrl" :alt="name" class="h-24 w-24 rounded-full object-cover" loading="lazy" decoding="async" />
    <UiAvatar v-else :label="name" :name="name" size="lg" />
    <span class="grid gap-1">
      <strong class="font-serif text-lg text-[var(--text)]">{{ name }}</strong>
      <span class="text-sm text-[var(--text-muted)]">{{ bio }}</span>
      <span class="text-xs font-semibold text-[var(--gold)]">{{ bookCountLabel }}</span>
    </span>
  </NuxtLink>
</template>
