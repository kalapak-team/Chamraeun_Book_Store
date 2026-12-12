<script setup lang="ts">
export interface UiSelectOption {
  value: string
  label: string
  disabled?: boolean
}

defineProps<{
  id: string
  label: string
  modelValue: string
  options: UiSelectOption[]
  placeholder?: string
  error?: string
  required?: boolean
  disabled?: boolean
}>()
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
</script>

<template>
  <div class="grid gap-1.5">
    <label :for="id" class="text-sm font-semibold text-[var(--text)]">{{ label }}</label>
    <select
      :id="id"
      :value="modelValue"
      :required="required"
      :disabled="disabled"
      :aria-invalid="error ? true : undefined"
      :aria-describedby="error ? `${id}-error` : undefined"
      class="min-h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)] outline-none focus:border-[var(--gold)] focus:ring-2 focus:ring-[var(--gold)]/20 disabled:cursor-not-allowed disabled:opacity-60"
      @change="emit('update:modelValue', ($event.target as HTMLSelectElement).value)"
    >
      <option v-if="placeholder" disabled value="">{{ placeholder }}</option>
      <option v-for="option in options" :key="option.value" :value="option.value" :disabled="option.disabled">
        {{ option.label }}
      </option>
    </select>
    <p v-if="error" :id="`${id}-error`" class="text-xs text-[var(--error)]">{{ error }}</p>
  </div>
</template>
