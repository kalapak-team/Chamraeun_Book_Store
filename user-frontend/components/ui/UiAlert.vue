<script setup lang="ts">
withDefaults(defineProps<{
  tone?: 'info' | 'success' | 'warning' | 'danger'
  title?: string
}>(), {
  tone: 'info',
  title: '',
})
</script>

<template>
  <div
    class="rounded-lg border p-4"
    :class="{
      'border-[var(--info)]/30 bg-[var(--info)]/10 text-[var(--info)]': tone === 'info',
      'border-[var(--success)]/30 bg-[var(--success)]/10 text-[var(--success)]': tone === 'success',
      'border-[var(--warning)]/30 bg-[var(--warning)]/10 text-[var(--warning)]': tone === 'warning',
      'border-[var(--danger)]/30 bg-[var(--danger)]/10 text-[var(--danger)]': tone === 'danger',
    }"
    :role="tone === 'danger' ? 'alert' : 'status'"
  >
    <h3 v-if="title" class="font-semibold">{{ title }}</h3>
    <div class="text-sm"><slot /></div>
  </div>
</template>
