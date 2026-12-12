<script setup lang="ts">
defineProps<{
  label: string
  value: string | number
  icon: string
  trend?: string
  trendUp?: boolean
  comparison?: string
}>()
</script>

<template>
  <article class="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm transition-shadow duration-150 hover:shadow-md">
    <div class="flex items-start justify-between gap-3">
      <div class="min-w-0">
        <p class="text-sm font-medium text-[var(--text-muted)]">{{ label }}</p>
        <p class="mt-3 truncate font-serif text-3xl font-semibold tabular-nums tracking-tight">{{ value }}</p>
      </div>
      <span class="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[var(--cream)] text-[var(--primary)]">
        <Icon :name="icon" class="h-5 w-5" aria-hidden="true" />
      </span>
    </div>
    <div v-if="trend" class="mt-4 flex flex-wrap items-center gap-2 text-xs">
      <span class="inline-flex items-center gap-1 rounded-full px-2 py-1 font-semibold" :class="trendUp ? 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200' : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200'">
        <Icon :name="trendUp ? 'heroicons:arrow-trending-up' : 'heroicons:arrow-trending-down'" class="h-3.5 w-3.5" aria-hidden="true" />
        {{ trend }}
      </span>
      <span class="text-[var(--text-muted)]">{{ comparison }}</span>
    </div>
  </article>
</template>
