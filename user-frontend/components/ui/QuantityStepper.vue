<script setup lang="ts">
const props = withDefaults(defineProps<{
  id: string
  label: string
  decreaseLabel: string
  increaseLabel: string
  modelValue: number
  min?: number
  max?: number
  disabled?: boolean
}>(), {
  min: 1,
  max: Number.MAX_SAFE_INTEGER,
})
const emit = defineEmits<{ 'update:modelValue': [value: number] }>()

const update = (value: number) => {
  emit('update:modelValue', Math.max(props.min, Math.min(props.max, value)))
}
</script>

<template>
  <div class="inline-flex min-h-11 items-center rounded-lg border border-[var(--border)]" role="group" :aria-label="label">
    <button
      type="button"
      class="grid h-10 w-10 place-items-center rounded-l-lg focus-visible:outline-2 focus-visible:outline-[var(--gold)] disabled:opacity-50"
      :aria-label="decreaseLabel"
      :disabled="disabled || modelValue <= min"
      @click="update(modelValue - 1)"
    >
      <Icon name="heroicons:minus-small" class="h-5 w-5" />
    </button>
    <output :id="id" class="min-w-10 text-center text-sm font-semibold" aria-live="polite">{{ modelValue }}</output>
    <button
      type="button"
      class="grid h-10 w-10 place-items-center rounded-r-lg focus-visible:outline-2 focus-visible:outline-[var(--gold)] disabled:opacity-50"
      :aria-label="increaseLabel"
      :disabled="disabled || modelValue >= max"
      @click="update(modelValue + 1)"
    >
      <Icon name="heroicons:plus-small" class="h-5 w-5" />
    </button>
  </div>
</template>
