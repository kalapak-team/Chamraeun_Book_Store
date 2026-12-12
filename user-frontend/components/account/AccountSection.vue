<script setup lang="ts">
const props = defineProps<{
  title: string
  state?: 'ready' | 'loading' | 'error'
}>()
const emit = defineEmits<{ retry: [] }>()
const { t } = useI18n()
</script>

<template>
  <section class="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm transition-shadow duration-150">
    <div v-if="state === 'loading'" role="status" aria-busy="true" class="space-y-4" :aria-label="t('account.loading')">
      <div class="h-5 w-40 animate-pulse rounded bg-[var(--cream)]" />
      <div class="h-24 animate-pulse rounded-xl bg-[var(--cream)]" />
      <div class="h-4 w-3/4 animate-pulse rounded bg-[var(--cream)]" />
    </div>
    <div v-else-if="state === 'error'" role="alert" class="grid min-h-32 place-items-center text-center">
      <div>
        <p class="font-medium">{{ t('account.loadError') }}</p>
        <button
          type="button"
          class="mt-3 rounded-full border border-[var(--border)] px-4 py-2 text-sm font-semibold transition-colors duration-150 hover:bg-[var(--cream)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
          :aria-label="t('account.retrySection', { section: props.title })"
          @click="emit('retry')"
        >
          {{ t('account.retry') }}
        </button>
      </div>
    </div>
    <slot v-else />
  </section>
</template>
