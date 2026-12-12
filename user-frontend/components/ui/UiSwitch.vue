<script setup lang="ts">
defineProps<{
  id: string
  label: string
  modelValue: boolean
  disabled?: boolean
}>()
const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>()
</script>

<template>
  <button
    :id="id"
    type="button"
    role="switch"
    :aria-checked="modelValue"
    :aria-label="label"
    :disabled="disabled"
    class="inline-flex min-h-11 items-center gap-3 text-sm text-[var(--text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)] disabled:cursor-not-allowed disabled:opacity-60"
    @click="emit('update:modelValue', !modelValue)"
  >
    <span
      class="relative h-6 w-11 rounded-full transition-colors"
      :class="modelValue ? 'bg-[var(--primary)]' : 'bg-[var(--border)]'"
      aria-hidden="true"
    >
      <span
        class="absolute top-1 h-4 w-4 rounded-full bg-white transition-transform"
        :class="modelValue ? 'translate-x-6' : 'translate-x-1'"
      />
    </span>
    <span>{{ label }}</span>
  </button>
</template>
