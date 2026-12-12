<script setup lang="ts">
interface SelectOption {
  value: string
  label: string
}
withDefaults(defineProps<{
  modelValue: string
  options: SelectOption[]
  id?: string
  disabled?: boolean
  invalid?: boolean
}>(), { id: undefined, disabled: false, invalid: false })
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
</script>

<template>
  <select
    :id="id"
    :value="modelValue"
    :disabled="disabled"
    :aria-invalid="invalid"
    class="h-10 min-w-0 w-full rounded-lg border bg-[var(--surface)] px-3 text-sm text-[var(--text)] outline-none transition focus:border-[var(--gold)] focus:ring-2 focus:ring-[var(--gold)]/20 disabled:cursor-not-allowed disabled:opacity-60"
    :class="invalid ? 'border-[var(--error)]' : 'border-[var(--border)]'"
    @change="emit('update:modelValue', ($event.target as HTMLSelectElement).value)"
  >
    <option v-for="option in options" :key="option.value" :value="option.value">{{ option.label }}</option>
  </select>
</template>
