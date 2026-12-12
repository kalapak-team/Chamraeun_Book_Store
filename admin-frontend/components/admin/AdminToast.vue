<script setup lang="ts">
const { messages, dismiss } = useAdminToast()
const { t } = useI18n()
</script>

<template>
  <div class="fixed bottom-4 right-4 z-[var(--z-index-toast)] grid w-[min(24rem,calc(100vw-2rem))] gap-2" aria-live="polite">
    <div v-for="toast in messages" :key="toast.id" role="status" class="flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-4 shadow-lg">
      <Icon :name="toast.tone === 'error' ? 'heroicons:exclamation-circle' : toast.tone === 'success' ? 'heroicons:check-circle' : 'heroicons:information-circle'" class="mt-0.5 h-5 w-5 shrink-0" :class="toast.tone === 'error' ? 'text-[var(--error)]' : 'text-[var(--success)]'" aria-hidden="true" />
      <p class="min-w-0 flex-1 text-sm">{{ toast.message }}</p>
      <button type="button" class="grid h-6 w-6 shrink-0 place-items-center rounded hover:bg-[var(--cream)]" :aria-label="t('common.close')" @click="dismiss(toast.id)">
        <Icon name="heroicons:x-mark" class="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  </div>
</template>
