<script setup lang="ts">
withDefaults(defineProps<{
  tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'info'
}>(), {
  tone: 'neutral',
})
</script>

<template>
  <span
    class="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold"
    :class="{
      'bg-[var(--cream)] text-[var(--text)]': tone === 'neutral',
      'bg-[color-mix(in_srgb,var(--success)_14%,transparent)] text-[var(--success)]': tone === 'success',
      'bg-[color-mix(in_srgb,var(--warning)_14%,transparent)] text-[var(--warning)]': tone === 'warning',
      'bg-[color-mix(in_srgb,var(--danger)_14%,transparent)] text-[var(--danger)]': tone === 'danger',
      'bg-[color-mix(in_srgb,var(--info)_14%,transparent)] text-[var(--info)]': tone === 'info',
    }"
  >
    <slot />
  </span>
</template>
