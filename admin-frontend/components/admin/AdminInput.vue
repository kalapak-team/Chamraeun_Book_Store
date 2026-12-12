<script setup lang="ts">
withDefaults(defineProps<{
  modelValue: string
  id?: string
  type?: string
  placeholder?: string
  disabled?: boolean
  required?: boolean
  invalid?: boolean
  autocomplete?: string
}>(), { id: undefined, type: 'text', placeholder: '', disabled: false, required: false, invalid: false, autocomplete: undefined })
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
</script>

<template>
  <input
    :id="id"
    :value="modelValue"
    :type="type"
    :placeholder="placeholder"
    :disabled="disabled"
    :required="required"
    :autocomplete="autocomplete"
    :aria-invalid="invalid"
    class="h-10 min-w-0 w-full rounded-lg border bg-[var(--surface)] px-3 text-sm text-[var(--text)] outline-none transition focus:border-[var(--gold)] focus:ring-2 focus:ring-[var(--gold)]/20 disabled:cursor-not-allowed disabled:opacity-60"
    :class="invalid ? 'border-[var(--error)]' : 'border-[var(--border)]'"
    @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
  />
</template>
