<script setup lang="ts">
withDefaults(defineProps<{ rows?: number; compact?: boolean }>(), { rows: 4, compact: false })
const { t } = useI18n()
</script>

<template>
  <div role="status" aria-busy="true" class="grid gap-4" :aria-label="t('common.loading')">
    <div v-if="!compact" class="h-8 w-2/5 animate-pulse rounded-lg bg-[var(--cream)]" />
    <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <div v-for="row in Math.min(rows, 4)" :key="row" class="h-24 animate-pulse rounded-xl border border-[var(--border)] bg-[var(--surface)]" />
    </div>
    <div v-for="row in Math.max(1, rows - 1)" :key="`line-${row}`" class="h-12 animate-pulse rounded-lg bg-[var(--cream)]" />
  </div>
</template>
