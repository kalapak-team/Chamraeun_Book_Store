<script setup lang="ts">
defineProps<{ modelValue: boolean; label: string; description?: string; disabled?: boolean }>()
const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>()
</script>

<template>
  <button
    type="button"
    role="switch"
    :aria-checked="modelValue"
    :disabled="disabled"
    class="inline-flex min-w-0 items-center gap-3 text-left disabled:cursor-not-allowed disabled:opacity-60"
    @click="emit('update:modelValue', !modelValue)"
  >
    <span class="relative h-6 w-11 shrink-0 rounded-full transition-colors" :class="modelValue ? 'bg-[var(--primary)]' : 'bg-[var(--border)]'">
      <span class="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform" :class="modelValue ? 'translate-x-[22px]' : 'translate-x-0.5'" />
    </span>
    <span>
      <span class="block text-sm font-medium">{{ label }}</span>
      <span v-if="description" class="mt-0.5 block text-xs text-[var(--text-muted)]">{{ description }}</span>
    </span>
  </button>
</template>
