<script setup lang="ts">
withDefaults(defineProps<{
  label: string
  disabled?: boolean
  type?: 'button' | 'submit' | 'reset'
}>(), {
  type: 'button',
})
</script>

<template>
  <button
    :type="type"
    :aria-label="label"
    :disabled="disabled"
    class="grid min-h-11 min-w-11 place-items-center rounded-full text-[var(--text)] transition hover:bg-[var(--cream)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)] disabled:cursor-not-allowed disabled:opacity-50"
  >
    <slot />
  </button>
</template>
