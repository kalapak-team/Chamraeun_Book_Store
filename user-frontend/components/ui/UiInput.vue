<script setup lang="ts">
const props = defineProps<{
  id: string
  label: string
  modelValue: string
  type?: 'text' | 'email' | 'password' | 'search' | 'tel' | 'url'
  placeholder?: string
  hint?: string
  error?: string
  autocomplete?: string
  required?: boolean
  disabled?: boolean
}>()
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
const describedBy = computed(() => [
  props.hint ? `${props.id}-hint` : undefined,
  props.error ? `${props.id}-error` : undefined,
].filter(Boolean).join(' ') || undefined)
</script>

<template>
  <div class="grid gap-1.5">
    <label :for="id" class="text-sm font-semibold text-[var(--text)]">{{ label }}</label>
    <input
      :id="id"
      :type="type ?? 'text'"
      :value="modelValue"
      :placeholder="placeholder"
      :autocomplete="autocomplete"
      :required="required"
      :disabled="disabled"
      :aria-invalid="error ? true : undefined"
      :aria-describedby="describedBy"
      class="min-h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--gold)] focus:ring-2 focus:ring-[var(--gold)]/20 disabled:cursor-not-allowed disabled:opacity-60"
      @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    />
    <p v-if="hint" :id="`${id}-hint`" class="text-xs text-[var(--text-muted)]">{{ hint }}</p>
    <p v-if="error" :id="`${id}-error`" class="text-xs text-[var(--error)]">{{ error }}</p>
  </div>
</template>
