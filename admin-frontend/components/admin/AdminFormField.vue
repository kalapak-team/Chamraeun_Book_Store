<script setup lang="ts">
defineProps<{
  id: string
  label: string
  hint?: string
  error?: string
  required?: boolean
}>()
</script>

<template>
  <div class="grid min-w-0 gap-1.5">
    <label :for="id" class="text-sm font-semibold">
      {{ label }}
      <span v-if="required" class="text-[var(--error)]" aria-hidden="true">*</span>
    </label>
    <slot />
    <p v-if="error" class="text-xs text-[var(--error)]" role="alert">{{ error }}</p>
    <p v-else-if="hint" class="text-xs leading-5 text-[var(--text-muted)]">{{ hint }}</p>
  </div>
</template>
