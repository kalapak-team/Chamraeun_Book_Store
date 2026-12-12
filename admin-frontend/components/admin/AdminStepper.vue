<script setup lang="ts">
defineProps<{ steps: string[]; activeIndex: number }>()
const { t } = useI18n()
</script>

<template>
  <ol class="grid grid-cols-2 gap-3 sm:grid-cols-5" :aria-label="t('orders.timeline')">
    <li v-for="(step, index) in steps" :key="`${step}-${index}`" class="flex min-w-0 items-center gap-2">
      <span class="grid h-7 w-7 shrink-0 place-items-center rounded-full border text-xs font-bold" :class="index <= activeIndex ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]' : 'border-[var(--border)] text-[var(--text-muted)]'">
        <Icon v-if="index < activeIndex" name="heroicons:check" class="h-4 w-4" aria-hidden="true" />
        <span v-else>{{ index + 1 }}</span>
      </span>
      <span class="truncate text-xs text-[var(--text-muted)]">{{ step }}</span>
    </li>
  </ol>
</template>
