<script setup lang="ts">
withDefaults(defineProps<{ title?: string; description?: string }>(), { title: undefined, description: undefined })
defineEmits<{ retry: [] }>()
const { t } = useI18n()
</script>

<template>
  <div role="alert" class="grid justify-items-center gap-3 px-5 py-12 text-center">
    <span class="grid h-12 w-12 place-items-center rounded-full bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200">
      <Icon name="heroicons:exclamation-triangle" class="h-6 w-6" aria-hidden="true" />
    </span>
    <div>
      <h3 class="font-semibold">{{ title ?? t('common.errorTitle') }}</h3>
      <p class="mt-1 max-w-md text-sm leading-6 text-[var(--text-muted)]">{{ description ?? t('common.errorDescription') }}</p>
    </div>
    <button
      type="button"
      class="rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-semibold transition-colors hover:bg-[var(--cream)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
      @click="$emit('retry')"
    >
      {{ t('common.retry') }}
    </button>
  </div>
</template>
