<script setup lang="ts">
defineProps<{ price: number; compareAt?: number | null }>()
const money = useMoney()
</script>

<template>
  <div>
    <div class="flex flex-wrap items-baseline gap-2">
      <span class="text-base font-bold text-[var(--primary)]">{{ money.format(price) }}</span>
      <span v-if="compareAt" class="text-xs text-[var(--text-muted)] line-through">{{
        money.format(compareAt)
      }}</span>
    </div>
    <p class="mt-0.5 text-xs text-[var(--text-muted)]">
      {{ money.currency.value === 'USD' ? money.khr(price) : money.usd(price) }}
    </p>
  </div>
</template>
