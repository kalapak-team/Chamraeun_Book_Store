<script setup lang="ts">
defineProps<{ price: number; compareAt?: number | null }>()

const config = useRuntimeConfig()
const { locale } = useI18n()
const exchangeRate = computed(() => Number(config.public.exchangeRate || 4100))

const formatUsd = (value: number) =>
  new Intl.NumberFormat(locale.value === 'km' ? 'km-KH' : 'en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value)

const formatKhr = (value: number) =>
  new Intl.NumberFormat(locale.value === 'km' ? 'km-KH' : 'en-US', {
    style: 'currency',
    currency: 'KHR',
    maximumFractionDigits: 0,
  }).format(Math.round(value * exchangeRate.value))
</script>

<template>
  <div>
    <div class="flex flex-wrap items-baseline gap-2">
      <span class="text-base font-bold text-[var(--primary)]">{{ formatUsd(price) }}</span>
      <span v-if="compareAt" class="text-xs text-[var(--text-muted)] line-through">{{
        formatUsd(compareAt)
      }}</span>
    </div>
    <p class="mt-0.5 text-xs text-[var(--text-muted)]">{{ formatKhr(price) }}</p>
  </div>
</template>
