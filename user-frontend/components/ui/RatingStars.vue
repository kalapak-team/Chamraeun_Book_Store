<script setup lang="ts">
defineProps<{ rating: number; count?: number }>()
</script>

<template>
  <div
    class="flex items-center gap-1.5"
    :aria-label="`${rating} out of 5 stars${count ? `, ${count} reviews` : ''}`"
  >
    <div class="flex gap-0.5 text-[var(--gold)]" aria-hidden="true">
      <span v-for="star in 5" :key="star" class="relative h-4 w-4">
        <Icon name="heroicons:star-solid" class="absolute inset-0 h-4 w-4 text-[var(--border)]" />
        <span
          class="absolute inset-y-0 left-0 overflow-hidden"
          :style="{ width: `${Math.max(0, Math.min(100, (rating - (star - 1)) * 100))}%` }"
        >
          <Icon name="heroicons:star-solid" class="h-4 w-4 max-w-none" />
        </span>
      </span>
    </div>
    <span v-if="count" class="text-xs text-[var(--text-muted)]">({{ count }})</span>
  </div>
</template>
