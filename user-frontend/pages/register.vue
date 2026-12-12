<script setup lang="ts">
const { t } = useI18n()
</script>
<template>
  <div class="mx-auto max-w-md px-4 py-16">
    <h1 class="font-serif text-4xl">{{ t('pages.register') }}</h1>
    <form class="mt-8 grid gap-4" @submit.prevent="navigateTo('/verify-email')">
      <label class="grid gap-2 text-sm">{{ t('pages.name') }}<input type="text" required class="h-12 rounded-lg border border-[var(--border)] px-4" /></label>
      <label class="grid gap-2 text-sm">{{ t('pages.email') }}<input type="email" required class="h-12 rounded-lg border border-[var(--border)] px-4" /></label>
      <label class="grid gap-2 text-sm">{{ t('pages.password') }}<input type="password" required class="h-12 rounded-lg border border-[var(--border)] px-4" /></label>
      <button type="submit" class="h-12 rounded-full bg-[var(--primary)] text-sm font-bold text-white">{{ t('pages.register') }}</button>
    </form>
  </div>
</template>
