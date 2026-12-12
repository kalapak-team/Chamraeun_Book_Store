<script setup lang="ts">
withDefaults(defineProps<{ modelValue: string; id?: string; label: string; disabled?: boolean }>(), { id: undefined, disabled: false })
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
</script>

<template>
  <label class="grid min-w-0 gap-1.5 text-sm font-semibold" :for="id">
    {{ label }}
    <input
      :id="id"
      type="date"
      :value="modelValue"
      :disabled="disabled"
      class="h-10 min-w-0 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm font-normal text-[var(--text)] outline-none focus:border-[var(--gold)] focus:ring-2 focus:ring-[var(--gold)]/20 disabled:opacity-60"
      @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    />
  </label>
</template>
