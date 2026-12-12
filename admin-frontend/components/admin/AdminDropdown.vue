<script setup lang="ts">
defineProps<{ label: string; ariaLabel?: string }>()
const open = ref(false)
const { t } = useI18n()
</script>

<template>
  <div class="relative">
    <button
      type="button"
      class="inline-flex min-h-9 items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm font-medium hover:bg-[var(--cream)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
      :aria-label="ariaLabel ?? label"
      :aria-expanded="open"
      @click="open = !open"
    >
      {{ label }}
      <Icon name="heroicons:chevron-down" class="h-4 w-4" aria-hidden="true" />
    </button>
    <div v-if="open" class="absolute right-0 top-full z-[var(--z-index-dropdown)] mt-2 min-w-48 rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] p-1 shadow-lg" @keydown.esc="open = false">
      <slot :close="() => open = false" />
      <button type="button" class="sr-only" @click="open = false">{{ t('common.close') }}</button>
    </div>
  </div>
</template>
