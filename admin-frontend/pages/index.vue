<script setup lang="ts">
const { t } = useI18n()
const authenticated = useCookie<boolean>('chamraeun-admin-authenticated', { default: () => false })
const logout = () => {
  authenticated.value = false
  navigateTo('/login')
}

useHead({
  title: t('app.name'),
})

definePageMeta({
  middleware: () => {
    const session = useCookie<boolean>('chamraeun-admin-authenticated', { default: () => false })
    if (!session.value) return navigateTo('/login')
  },
})
</script>

<template>
  <main class="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-16">
    <img
      src="/images/chamraeun-book-store-logo.png"
      :alt="t('app.name')"
      width="1536"
      height="1024"
      class="h-auto w-32 object-contain"
    >
    <h1 class="mt-4 font-serif text-4xl font-semibold text-ink-950">{{ t('app.foundationTitle') }}</h1>
    <p class="mt-4 max-w-xl text-ink-800">{{ t('app.foundationDescription') }}</p>
    <div class="mt-8 flex items-center gap-4">
      <p class="text-sm font-semibold">{{ t('auth.adminSession') }}</p>
      <button type="button" class="rounded-full border border-ink-100 px-4 py-2 text-sm font-semibold"
        @click="logout">{{ t('auth.logout') }}</button>
    </div>
  </main>
</template>
