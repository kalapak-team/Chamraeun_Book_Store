<script setup lang="ts">
const props = defineProps<{
  status?: string
  label?: string
  tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'purple'
}>()
const { t } = useI18n()

const toneClass = computed(() => {
  const tones = {
    pending: 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200',
    unpaid: 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200',
    low: 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200',
    paid: 'bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-200',
    packed: 'bg-purple-100 text-purple-900 dark:bg-purple-950 dark:text-purple-200',
    shipped: 'bg-teal-100 text-teal-900 dark:bg-teal-950 dark:text-teal-200',
    delivered: 'bg-green-100 text-green-900 dark:bg-green-950 dark:text-green-200',
    cancelled: 'bg-gray-200 text-gray-800 dark:bg-gray-800 dark:text-gray-200',
    refunded: 'bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200',
    draft: 'bg-gray-200 text-gray-800 dark:bg-gray-800 dark:text-gray-200',
    published: 'bg-green-100 text-green-900 dark:bg-green-950 dark:text-green-200',
    hidden: 'bg-gray-200 text-gray-800 dark:bg-gray-800 dark:text-gray-200',
    approved: 'bg-green-100 text-green-900 dark:bg-green-950 dark:text-green-200',
    active: 'bg-green-100 text-green-900 dark:bg-green-950 dark:text-green-200',
    inactive: 'bg-gray-200 text-gray-800 dark:bg-gray-800 dark:text-gray-200',
    outOfStock: 'bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200',
    verified: 'bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-200',
    unverified: 'bg-gray-200 text-gray-800 dark:bg-gray-800 dark:text-gray-200',
    blocked: 'bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200',
    unblocked: 'bg-green-100 text-green-900 dark:bg-green-950 dark:text-green-200',
  } as const
  const variants = {
    neutral: 'bg-[var(--cream)] text-[var(--text)]',
    success: 'bg-green-100 text-green-900 dark:bg-green-950 dark:text-green-200',
    warning: 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200',
    danger: 'bg-red-100 text-red-900 dark:bg-red-950 dark:text-red-200',
    info: 'bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-200',
    purple: 'bg-purple-100 text-purple-900 dark:bg-purple-950 dark:text-purple-200',
  } as const
  if (props.tone) return variants[props.tone]
  if (props.status && props.status in tones) return tones[props.status as keyof typeof tones]
  return variants.neutral
})

const text = computed(() => {
  if (props.label) return props.label
  if (!props.status) return ''
  const key = `status.${props.status}`
  return t(key)
})
</script>

<template>
  <span class="inline-flex min-h-6 items-center rounded-full px-2.5 py-1 text-xs font-semibold leading-4" :class="toneClass">
    {{ text }}
  </span>
</template>
