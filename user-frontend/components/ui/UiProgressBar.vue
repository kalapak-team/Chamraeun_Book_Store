<script setup lang="ts">
const props = withDefaults(defineProps<{
  label: string
  value: number
  max?: number
}>(), {
  max: 100,
})
const percentage = computed(() => props.max > 0 ? Math.max(0, Math.min(100, (props.value / props.max) * 100)) : 0)
</script>

<template>
  <div class="grid gap-2">
    <div
      class="h-2 overflow-hidden rounded-full bg-[var(--cream)]"
      role="progressbar"
      :aria-label="label"
      :aria-valuemin="0"
      :aria-valuemax="max"
      :aria-valuenow="Math.max(0, Math.min(value, max))"
    >
      <div class="h-full rounded-full bg-[var(--gold)] transition-[width]" :style="{ width: `${percentage}%` }" />
    </div>
    <slot />
  </div>
</template>
