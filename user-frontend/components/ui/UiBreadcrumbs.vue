<script setup lang="ts">
export interface BreadcrumbItem {
  label: string
  href?: string
}

defineProps<{
  items: BreadcrumbItem[]
  label: string
}>()
</script>

<template>
  <nav :aria-label="label">
    <ol class="flex flex-wrap items-center gap-2 text-sm text-[var(--text-muted)]">
      <li v-for="(item, index) in items" :key="`${item.label}-${index}`" class="flex items-center gap-2">
        <NuxtLink
          v-if="item.href && index < items.length - 1"
          :to="item.href"
          class="min-h-9 inline-flex items-center hover:text-[var(--text)] focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
        >
          {{ item.label }}
        </NuxtLink>
        <span v-else :aria-current="index === items.length - 1 ? 'page' : undefined" class="min-h-9 inline-flex items-center">
          {{ item.label }}
        </span>
        <Icon v-if="index < items.length - 1" name="heroicons:chevron-right" class="h-4 w-4" aria-hidden="true" />
      </li>
    </ol>
  </nav>
</template>
