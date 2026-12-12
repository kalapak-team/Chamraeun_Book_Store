<script setup lang="ts">
const props = defineProps<{ rating: number; count?: number }>()
const { t } = useI18n()
</script>

<template>
  <div
    class="flex items-center gap-1.5"
    role="img"
    :aria-label="t('components.ratingLabel', { rating: props.rating, count: props.count ?? 0 })"
  >
    <div class="flex gap-0.5 text-[var(--gold)]" aria-hidden="true">
      <span v-for="star in 5" :key="star" class="relative h-4 w-4">
        <Icon name="heroicons:star-solid" class="absolute inset-0 h-4 w-4 text-[var(--border)]" />
        <span
          class="absolute inset-y-0 left-0 overflow-hidden"
          :style="{ width: `${Math.max(0, Math.min(100, (props.rating - (star - 1)) * 100))}%` }"
        >
          <Icon name="heroicons:star-solid" class="h-4 w-4 max-w-none" />
        </span>
      </span>
    </div>
    <span v-if="props.count" class="text-xs text-[var(--text-muted)]">({{ props.count }})</span>
  </div>
</template>
