<script setup lang="ts">
const { t } = useI18n()
const route = useRoute()
const authenticated = useCookie<boolean>('chamraeun-admin-authenticated', { default: () => false })
const email = ref('')
const password = ref('')
const errorMessage = ref('')
const demoEnabled = import.meta.dev

const submit = () => {
  const isDemoAdmin =
    demoEnabled &&
    email.value.trim().toLowerCase() === 'admin@chamraeun.test' &&
    password.value === 'Admin123!'

  if (!isDemoAdmin) {
    errorMessage.value = t('auth.invalidCredentials')
    return
  }

  authenticated.value = true
  navigateTo(typeof route.query.redirect === 'string' ? route.query.redirect : '/')
}
</script>

<template>
  <main class="grid min-h-screen place-items-center bg-paper px-4 py-12 text-ink-950">
    <section class="w-full max-w-md rounded-2xl border border-ink-100 bg-white p-8 shadow-sm">
      <NuxtLink to="/" class="font-serif text-xl">{{ t('app.name') }}</NuxtLink>
      <h1 class="mt-8 font-serif text-3xl">{{ t('auth.loginTitle') }}</h1>
      <form class="mt-6 grid gap-4" @submit.prevent="submit">
        <label class="grid gap-2 text-sm">
          {{ t('auth.email') }}
          <input v-model="email" type="email" required autocomplete="username"
            class="h-12 rounded-lg border border-ink-100 bg-paper px-4 outline-none focus:border-amber-500" />
        </label>
        <label class="grid gap-2 text-sm">
          {{ t('auth.password') }}
          <input v-model="password" type="password" required autocomplete="current-password"
            class="h-12 rounded-lg border border-ink-100 bg-paper px-4 outline-none focus:border-amber-500" />
        </label>
        <p v-if="errorMessage" role="alert" class="text-sm text-red-700">{{ errorMessage }}</p>
        <button type="submit" class="h-12 rounded-full bg-ink-950 text-sm font-bold text-white">
          {{ t('auth.login') }}
        </button>
      </form>
      <aside v-if="demoEnabled" class="mt-6 rounded-lg border border-ink-100 bg-paper p-4 text-sm">
        <p class="font-bold">{{ t('auth.demoAccount') }}</p>
        <p class="mt-2">{{ t('auth.email') }}: admin@chamraeun.test</p>
        <p>{{ t('auth.password') }}: Admin123!</p>
        <p class="mt-2 text-xs text-ink-800">{{ t('auth.demoOnly') }}</p>
      </aside>
    </section>
  </main>
</template>
