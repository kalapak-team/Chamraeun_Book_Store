<script setup lang="ts">
defineProps<{
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  loading?: boolean
  disabled?: boolean
  type?: 'button' | 'submit' | 'reset'
}>()
</script>

<template>
  <button
    class="inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)] disabled:cursor-not-allowed disabled:opacity-60"
    :class="{
      'bg-[var(--primary)] text-[var(--primary-foreground)] hover:brightness-110': variant === 'primary' || !variant,
      'border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--primary)]':
        variant === 'secondary',
      'text-[var(--text)] hover:bg-[var(--surface)]': variant === 'ghost',
      'bg-[var(--danger)] text-[var(--danger-foreground)] hover:brightness-110': variant === 'danger',
    }"
    :type="type"
    :disabled="loading || disabled"
    :aria-busy="loading || undefined"
  >
    <span
      v-if="loading"
      class="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent"
      aria-hidden="true"
    />
    <slot />
  </button>
</template>
