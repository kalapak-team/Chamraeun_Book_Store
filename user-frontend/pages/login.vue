<script setup lang="ts">
const { t } = useI18n()
const route = useRoute()
const auth = useCookie<boolean>('chamraeun-authenticated', { default: () => false })
const email = ref('')
const password = ref('')
const submit = () => {
  if (!email.value || !password.value) return
  auth.value = true
  navigateTo(typeof route.query.redirect === 'string' ? route.query.redirect : '/account')
}
</script>
<template>
  <div class="mx-auto max-w-md px-4 py-16">
    <h1 class="font-serif text-4xl">{{ t('pages.login') }}</h1>
    <form class="mt-8 grid gap-4" @submit.prevent="submit">
      <label class="grid gap-2 text-sm">{{ t('pages.email') }}<input v-model="email" type="email" required class="h-12 rounded-lg border border-[var(--border)] px-4" /></label>
      <label class="grid gap-2 text-sm">{{ t('pages.password') }}<input v-model="password" type="password" required class="h-12 rounded-lg border border-[var(--border)] px-4" /></label>
      <button type="submit" class="h-12 rounded-full bg-[var(--primary)] text-sm font-bold text-white">{{ t('pages.login') }}</button>
      <NuxtLink to="/forgot-password" class="text-center text-sm text-[var(--primary)]">{{ t('pages.forgotPassword') }}</NuxtLink>
      <NuxtLink to="/register" class="text-center text-sm">{{ t('pages.register') }}</NuxtLink>
    </form>
  </div>
</template>
