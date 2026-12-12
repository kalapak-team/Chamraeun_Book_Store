<script setup lang="ts">
definePageMeta({ middleware: 'account-auth', layout: 'account' })

const { t, locale } = useI18n()
const account = useAccountMock()
const authenticated = useCookie<boolean>('chamraeun-authenticated', { default: () => false })
const role = useCookie<string | null>('chamraeun-role', { default: () => null })
const form = reactive({ current: '', next: '', confirm: '' })
const showCurrent = ref(false)
const showNext = ref(false)
const showConfirm = ref(false)
const deleteDialog = ref(false)
const mismatch = ref(false)
const notice = ref('')
const strength = computed(() => {
  let score = 0
  if (form.next.length >= 8) score += 1
  if (/[A-Z]/.test(form.next) && /[a-z]/.test(form.next)) score += 1
  if (/\d/.test(form.next)) score += 1
  if (/[^A-Za-z0-9]/.test(form.next)) score += 1
  return score
})
const strengthLabel = computed(() => strength.value < 2 ? t('account.passwordWeak') : strength.value < 4 ? t('account.passwordFair') : t('account.passwordStrong'))
const formatDate = (value: string) => new Intl.DateTimeFormat(locale.value === 'km' ? 'km-KH' : 'en-US', {
  year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC',
}).format(new Date(`${value}T00:00:00Z`))
const updatePassword = () => {
  if (form.next !== form.confirm) {
    mismatch.value = true
    return
  }
  mismatch.value = false
  form.current = ''
  form.next = ''
  form.confirm = ''
  notice.value = t('account.passwordChanged')
}
const signOutOtherDevices = () => {
  account.value.activeSessions = account.value.activeSessions.filter((session) => session.current)
  notice.value = t('account.sessionsEnded')
}
const deleteAccount = async () => {
  deleteDialog.value = false
  authenticated.value = false
  role.value = null
  await navigateTo('/login')
}
useHead({ title: `${t('account.security')} | ${t('app.name')}` })
</script>

<template>
  <div class="grid min-w-0 gap-6">
    <header>
      <h1 class="font-serif text-3xl font-semibold">{{ t('account.securityTitle') }}</h1>
      <p class="mt-2 text-sm text-[var(--text-muted)]">{{ t('account.securityIntro') }}</p>
    </header>
    <p v-if="notice" role="status" class="rounded-xl border border-[var(--success)]/30 bg-[var(--success)]/10 p-4 text-sm">{{ notice }}</p>
    <form class="grid gap-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm" @submit.prevent="updatePassword">
      <h2 class="font-serif text-xl font-semibold">{{ t('account.changePassword') }}</h2>
      <label class="grid max-w-xl gap-2 text-sm">
        {{ t('account.currentPassword') }}
        <span class="flex rounded-lg border border-[var(--border)] bg-[var(--page-bg)] focus-within:border-[var(--gold)]">
          <input v-model="form.current" required :type="showCurrent ? 'text' : 'password'" autocomplete="current-password" class="h-12 min-w-0 flex-1 bg-transparent px-4 outline-none" />
          <button type="button" class="px-4 text-[var(--primary)]" :aria-label="showCurrent ? t('account.hidePassword') : t('account.showPassword')" @click="showCurrent = !showCurrent"><Icon :name="showCurrent ? 'heroicons:eye-slash' : 'heroicons:eye'" class="h-5 w-5" aria-hidden="true" /></button>
        </span>
      </label>
      <label class="grid max-w-xl gap-2 text-sm">
        {{ t('account.newPassword') }}
        <span class="flex rounded-lg border border-[var(--border)] bg-[var(--page-bg)] focus-within:border-[var(--gold)]">
          <input v-model="form.next" required minlength="8" :type="showNext ? 'text' : 'password'" autocomplete="new-password" class="h-12 min-w-0 flex-1 bg-transparent px-4 outline-none" />
          <button type="button" class="px-4 text-[var(--primary)]" :aria-label="showNext ? t('account.hidePassword') : t('account.showPassword')" @click="showNext = !showNext"><Icon :name="showNext ? 'heroicons:eye-slash' : 'heroicons:eye'" class="h-5 w-5" aria-hidden="true" /></button>
        </span>
        <span class="text-xs text-[var(--text-muted)]">{{ t('account.passwordStrength') }}: {{ strengthLabel }}</span>
        <span class="h-2 overflow-hidden rounded-full bg-[var(--cream)]"><span class="block h-full rounded-full bg-[var(--success)] transition-all duration-150" :style="{ width: `${strength * 25}%` }" /></span>
      </label>
      <label class="grid max-w-xl gap-2 text-sm">
        {{ t('account.confirmPassword') }}
        <span class="flex rounded-lg border border-[var(--border)] bg-[var(--page-bg)] focus-within:border-[var(--gold)]">
          <input v-model="form.confirm" required minlength="8" :type="showConfirm ? 'text' : 'password'" autocomplete="new-password" :aria-invalid="mismatch" class="h-12 min-w-0 flex-1 bg-transparent px-4 outline-none" />
          <button type="button" class="px-4 text-[var(--primary)]" :aria-label="showConfirm ? t('account.hidePassword') : t('account.showPassword')" @click="showConfirm = !showConfirm"><Icon :name="showConfirm ? 'heroicons:eye-slash' : 'heroicons:eye'" class="h-5 w-5" aria-hidden="true" /></button>
        </span>
        <span v-if="mismatch" role="alert" class="text-xs text-[var(--danger)]">{{ t('account.passwordMismatch') }}</span>
      </label>
      <div><button type="submit" class="rounded-full bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-[var(--primary-foreground)]">{{ t('account.changePassword') }}</button></div>
    </form>

    <section class="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
      <div class="flex flex-wrap items-start justify-between gap-4">
        <div><h2 class="font-serif text-xl font-semibold">{{ t('account.activeSessions') }}</h2><p class="mt-2 text-sm text-[var(--text-muted)]">{{ t('account.sessionsIntro') }}</p></div>
        <button type="button" class="rounded-full border border-[var(--border)] px-4 py-2.5 text-sm font-semibold transition-colors duration-150 hover:bg-[var(--cream)]" @click="signOutOtherDevices">{{ t('account.signOutOtherDevices') }}</button>
      </div>
      <ul class="mt-5 divide-y divide-[var(--border)]">
        <li v-for="session in account.activeSessions" :key="session.id" class="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0">
          <div class="flex items-center gap-3"><span class="grid h-10 w-10 place-items-center rounded-xl bg-[var(--cream)] text-[var(--primary)]"><Icon :name="session.deviceKey === 'mobileSession' ? 'heroicons:device-phone-mobile' : 'heroicons:computer-desktop'" class="h-5 w-5" aria-hidden="true" /></span><div><p class="font-medium">{{ t(`account.${session.deviceKey}`) }}</p><p class="mt-1 text-sm text-[var(--text-muted)]">{{ t(`account.${session.locationKey}`) }} · {{ formatDate(session.lastActiveAt) }}</p></div></div>
          <span v-if="session.current" class="rounded-full bg-[var(--cream)] px-3 py-1 text-xs font-semibold text-[var(--primary)]">{{ t('account.current') }}</span>
        </li>
      </ul>
    </section>

    <section class="rounded-2xl border border-[var(--danger)]/40 bg-[var(--surface)] p-6 shadow-sm">
      <h2 class="font-serif text-xl font-semibold text-[var(--danger)]">{{ t('account.dangerZone') }}</h2>
      <p class="mt-2 max-w-2xl text-sm text-[var(--text-muted)]">{{ t('account.deleteAccountText') }}</p>
      <button type="button" class="mt-5 rounded-full border border-[var(--danger)] px-5 py-2.5 text-sm font-semibold text-[var(--danger)] transition-colors duration-150 hover:bg-[var(--danger)]/10" @click="deleteDialog = true">{{ t('account.deleteAccount') }}</button>
    </section>

    <div v-if="deleteDialog" class="fixed inset-0 z-[var(--z-index-overlay)] grid place-items-center bg-black/50 p-4" @click.self="deleteDialog = false">
      <section role="alertdialog" aria-modal="true" :aria-labelledby="'delete-account-title'" class="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-xl">
        <h2 id="delete-account-title" class="font-serif text-xl font-semibold">{{ t('account.deleteAccountConfirm') }}</h2>
        <p class="mt-3 text-sm text-[var(--text-muted)]">{{ t('account.deleteAccountText') }}</p>
        <div class="mt-6 flex justify-end gap-3"><button type="button" class="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-semibold" @click="deleteDialog = false">{{ t('account.cancel') }}</button><button type="button" class="rounded-full bg-[var(--danger)] px-4 py-2 text-sm font-semibold text-[var(--danger-foreground)]" @click="deleteAccount">{{ t('account.deleteAccount') }}</button></div>
      </section>
    </div>
  </div>
</template>
