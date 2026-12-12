<script setup lang="ts">
const { t } = useI18n()
const route = useRoute()
const authenticated = useCookie<boolean>('chamraeun-admin-authenticated', { default: () => false })
const role = useCookie<'admin' | 'staff'>('chamraeun-admin-role', { default: () => 'admin' })
const email = ref('')
const password = ref('')
const errorMessage = ref('')
const demoEnabled = import.meta.dev
const passwordVisible = ref(false)

definePageMeta({ layout: 'auth' })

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
  role.value = 'admin'
  navigateTo(typeof route.query.redirect === 'string' ? route.query.redirect : '/')
}
</script>

<template>
  <main class="grid min-h-screen place-items-center bg-[var(--page-bg)] px-4 py-12 text-[var(--text)]">
    <section class="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-8 shadow-sm">
      <NuxtLink to="/" class="inline-flex">
        <img
          src="/images/chamraeun-book-store-logo.png"
          :alt="t('app.name')"
          width="1536"
          height="1024"
          class="h-auto w-28 object-contain"
        >
      </NuxtLink>
      <h1 class="mt-8 font-serif text-3xl">{{ t('auth.welcomeBack') }}</h1>
      <p class="mt-2 text-sm text-[var(--text-muted)]">{{ t('auth.loginDescription') }}</p>
      <form class="mt-6 grid gap-4" @submit.prevent="submit">
        <label class="grid gap-2 text-sm">
          {{ t('auth.email') }}
          <input v-model="email" type="email" required autocomplete="username"
            class="h-11 rounded-lg border border-[var(--border)] bg-[var(--page-bg)] px-4 text-sm outline-none focus:border-[var(--gold)] focus:ring-2 focus:ring-[var(--gold)]/20" />
        </label>
        <label class="grid gap-2 text-sm">
          {{ t('auth.password') }}
          <div class="relative">
            <input v-model="password" :type="passwordVisible ? 'text' : 'password'" required autocomplete="current-password"
              class="h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--page-bg)] px-4 pr-12 text-sm outline-none focus:border-[var(--gold)] focus:ring-2 focus:ring-[var(--gold)]/20" />
            <button type="button" class="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded hover:bg-[var(--cream)]" :aria-label="passwordVisible ? t('auth.hidePassword') : t('auth.showPassword')" @click="passwordVisible = !passwordVisible">
              <Icon :name="passwordVisible ? 'heroicons:eye-slash' : 'heroicons:eye'" class="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </label>
        <p v-if="errorMessage" role="alert" class="text-sm text-red-700">{{ errorMessage }}</p>
        <button type="submit" class="h-11 rounded-full bg-[var(--primary)] text-sm font-bold text-[var(--primary-foreground)] transition hover:brightness-110">
          {{ t('auth.login') }}
        </button>
      </form>
      <aside v-if="demoEnabled" class="mt-6 rounded-lg border border-[var(--border)] bg-[var(--page-bg)] p-4 text-sm">
        <p class="font-bold">{{ t('auth.demoAccount') }}</p>
        <p class="mt-2">{{ t('auth.email') }}: admin@chamraeun.test</p>
        <p>{{ t('auth.password') }}: Admin123!</p>
        <p class="mt-2 text-xs text-[var(--text-muted)]">{{ t('auth.demoOnly') }}</p>
      </aside>
    </section>
  </main>
</template>
