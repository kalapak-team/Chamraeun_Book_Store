<script setup lang="ts">
defineProps<{ error: { statusCode?: number } }>()

const { t } = useI18n()
const clear = () => clearError({ redirect: '/' })
const goBack = () => {
  if (import.meta.client && window.history.length > 1) window.history.back()
  else clear()
}
</script>

<template>
  <main class="grid min-h-screen place-items-center bg-[var(--page-bg)] px-5 py-12 text-[var(--text)]">
    <section class="grid max-w-lg justify-items-center gap-4 text-center">
      <img src="/images/chamraeun-book-store-logo.png" :alt="t('app.name')" class="h-16 w-auto" />
      <p class="font-serif text-7xl font-bold text-[var(--gold)]">{{ error.statusCode ?? 404 }}</p>
      <h1 class="font-serif text-3xl font-semibold">{{ t('error.title') }}</h1>
      <p class="text-sm leading-6 text-[var(--text-muted)]">{{ t('error.description') }}</p>
      <div class="flex flex-wrap justify-center gap-3">
        <button type="button" class="h-10 rounded-lg bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--primary-foreground)]" @click="clear">{{ t('error.backHome') }}</button>
        <button type="button" class="h-10 rounded-lg border border-[var(--border)] px-4 text-sm font-semibold" @click="goBack">{{ t('error.goBack') }}</button>
      </div>
    </section>
  </main>
</template>
