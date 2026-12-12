<script setup lang="ts">
defineProps<{
  name: string
  href: string
  countLabel: string
  iconName: string
}>()
</script>

<template>
  <NuxtLink
    :to="href"
    class="group flex min-h-32 flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 transition hover:-translate-y-0.5 hover:border-[var(--gold)] hover:shadow-md focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
  >
    <Icon :name="iconName" class="h-7 w-7 text-[var(--gold)]" aria-hidden="true" />
    <span class="grid gap-1">
      <strong class="font-serif text-lg text-[var(--text)]">{{ name }}</strong>
      <span class="text-xs text-[var(--text-muted)]">{{ countLabel }}</span>
    </span>
  </NuxtLink>
</template>
