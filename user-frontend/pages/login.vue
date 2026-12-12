<script setup lang="ts">
const { t } = useI18n()
const route = useRoute()
const auth = useCookie<boolean>('chamraeun-authenticated', { default: () => false })
const role = useCookie<string | null>('chamraeun-role', { default: () => null })
const email = ref('')
const password = ref('')
const errorMessage = ref('')
const demoEnabled = import.meta.dev

const submit = async () => {
  const isDemoCustomer =
    demoEnabled &&
    email.value.trim().toLowerCase() === 'customer@chamraeun.test' &&
    password.value === 'Customer123!'

  if (!isDemoCustomer) {
    errorMessage.value = t('auth.invalidCredentials')
    return
  }

  auth.value = true
  role.value = 'customer'
  await nextTick()
  await navigateTo(typeof route.query.redirect === 'string' ? route.query.redirect : '/account')
}
</script>
<template>
  <div class="mx-auto max-w-md px-4 py-16">
    <h1 class="font-serif text-4xl">{{ t('pages.login') }}</h1>
    <form class="mt-8 grid gap-4" @submit.prevent="submit">
      <label class="grid gap-2 text-sm">{{ t('pages.email') }}<input v-model="email" type="email" required class="h-12 rounded-lg border border-[var(--border)] px-4" /></label>
      <label class="grid gap-2 text-sm">{{ t('pages.password') }}<input v-model="password" type="password" required class="h-12 rounded-lg border border-[var(--border)] px-4" /></label>
      <p v-if="errorMessage" role="alert" class="text-sm text-[var(--error)]">{{ errorMessage }}</p>
      <button type="submit" class="h-12 rounded-full bg-[var(--primary)] text-sm font-bold text-white">{{ t('pages.login') }}</button>
      <NuxtLink to="/forgot-password" class="text-center text-sm text-[var(--primary)]">{{ t('pages.forgotPassword') }}</NuxtLink>
      <NuxtLink to="/register" class="text-center text-sm">{{ t('pages.register') }}</NuxtLink>
      <aside v-if="demoEnabled" class="mt-4 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 text-sm">
        <p class="font-bold">{{ t('auth.demoAccount') }}</p>
        <p class="mt-2">{{ t('pages.email') }}: customer@chamraeun.test</p>
        <p>{{ t('pages.password') }}: Customer123!</p>
        <p class="mt-2 text-xs text-[var(--text-muted)]">{{ t('auth.demoOnly') }}</p>
      </aside>
    </form>
  </div>
</template>
