<script setup lang="ts">
const { t } = useI18n()

useHead({
  title: t('app.name'),
})
</script>

<template>
  <main class="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-16">
    <p class="font-serif text-sm tracking-wide text-amber-500">{{ t('app.name') }}</p>
    <h1 class="mt-4 font-serif text-4xl font-semibold text-ink-950">{{ t('app.foundationTitle') }}</h1>
    <p class="mt-4 max-w-xl text-ink-800">{{ t('app.foundationDescription') }}</p>
  </main>
</template>
