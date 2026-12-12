<script setup lang="ts">
defineProps<{
  id: string
  name: string
  label: string
  value: string
  modelValue: string
  disabled?: boolean
}>()
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
</script>

<template>
  <label :for="id" class="inline-flex min-h-11 items-center gap-3 text-sm text-[var(--text)]">
    <input
      :id="id"
      type="radio"
      :name="name"
      :value="value"
      :checked="modelValue === value"
      :disabled="disabled"
      class="h-5 w-5 accent-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
      @change="emit('update:modelValue', value)"
    />
    <span>{{ label }}</span>
  </label>
</template>
