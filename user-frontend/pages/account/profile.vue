<script setup lang="ts">
definePageMeta({ middleware: 'account-auth', layout: 'account' })

const { t, setLocale } = useI18n()
const account = useAccountMock()
const form = reactive({
  name: account.value.profile.name,
  email: account.value.profile.email,
  phone: account.value.profile.phone,
  preferredLanguage: account.value.profile.preferredLanguage,
})
const avatarPreview = ref(account.value.profile.avatarUrl)
const notice = ref('')
const invalidPhone = ref(false)
const avatarError = ref(false)
const phonePattern = /^\+855\d{8,9}$/

const handleAvatar = (event: Event) => {
  const input = event.target
  if (!(input instanceof HTMLInputElement)) return
  const file = input.files?.[0]
  if (!file) return
  if (!file.type.startsWith('image/')) {
    avatarError.value = true
    return
  }
  avatarError.value = false
  if (avatarPreview.value.startsWith('blob:')) URL.revokeObjectURL(avatarPreview.value)
  avatarPreview.value = URL.createObjectURL(file)
}
const saveProfile = async () => {
  if (!phonePattern.test(form.phone.trim())) {
    invalidPhone.value = true
    return
  }
  invalidPhone.value = false
  account.value.profile.name = form.name.trim()
  account.value.profile.email = form.email.trim()
  account.value.profile.phone = form.phone.trim()
  account.value.profile.preferredLanguage = form.preferredLanguage
  account.value.profile.avatarUrl = avatarPreview.value
  await setLocale(form.preferredLanguage)
  notice.value = t('account.profileSaved')
}
useHead({ title: `${t('account.profile')} | ${t('app.name')}` })
</script>

<template>
  <div class="grid min-w-0 gap-6">
    <header>
      <h1 class="font-serif text-3xl font-semibold">{{ t('account.profileTitle') }}</h1>
      <p class="mt-2 text-sm text-[var(--text-muted)]">{{ t('account.profileIntro') }}</p>
    </header>
    <div v-if="notice" role="status" class="fixed right-4 top-4 z-[var(--z-index-toast)] max-w-sm rounded-xl border border-[var(--success)]/30 bg-[var(--surface)] p-4 text-sm shadow-lg">{{ notice }}</div>
    <form class="grid gap-6" @submit.prevent="saveProfile">
      <section class="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
        <h2 class="font-serif text-xl font-semibold">{{ t('account.profilePhoto') }}</h2>
        <div class="mt-5 flex flex-wrap items-center gap-5">
          <div class="grid h-24 w-24 place-items-center overflow-hidden rounded-full bg-[var(--cream)] text-2xl font-semibold text-[var(--primary)]">
            <img v-if="avatarPreview" :src="avatarPreview" :alt="t('account.avatarPreview')" class="h-full w-full object-cover" />
            <span v-else>{{ form.name.split(/\s+/).map((part) => part.charAt(0)).slice(0, 2).join('') }}</span>
          </div>
          <label class="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[var(--border)] px-4 py-2.5 text-sm font-semibold transition-colors duration-150 hover:bg-[var(--cream)]">
            <Icon name="heroicons:arrow-up-tray" class="h-4 w-4" aria-hidden="true" />
            {{ t('account.uploadAvatar') }}
            <input type="file" accept="image/*" class="sr-only" :aria-label="t('account.uploadAvatar')" @change="handleAvatar" />
          </label>
        </div>
        <p v-if="avatarError" role="alert" class="mt-3 text-sm text-[var(--danger)]">{{ t('account.invalidAvatarType') }}</p>
      </section>

      <section class="grid gap-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm sm:grid-cols-2">
        <h2 class="font-serif text-xl font-semibold sm:col-span-2">{{ t('account.profileTitle') }}</h2>
        <label class="grid gap-2 text-sm">{{ t('account.name') }}<input v-model="form.name" required autocomplete="name" class="h-12 rounded-lg border border-[var(--border)] bg-[var(--page-bg)] px-4 outline-none focus:border-[var(--gold)]" /></label>
        <label class="grid gap-2 text-sm">{{ t('account.email') }}<input v-model="form.email" required type="email" autocomplete="email" class="h-12 rounded-lg border border-[var(--border)] bg-[var(--page-bg)] px-4 outline-none focus:border-[var(--gold)]" /></label>
        <label class="grid gap-2 text-sm">{{ t('account.phone') }}<input v-model="form.phone" required type="tel" autocomplete="tel" :aria-invalid="invalidPhone" class="h-12 rounded-lg border border-[var(--border)] bg-[var(--page-bg)] px-4 outline-none focus:border-[var(--gold)]" /><span v-if="invalidPhone" role="alert" class="text-xs text-[var(--danger)]">{{ t('account.phoneInvalid') }}</span></label>
        <label class="grid gap-2 text-sm">{{ t('account.languagePreference') }}<select v-model="form.preferredLanguage" class="h-12 rounded-lg border border-[var(--border)] bg-[var(--page-bg)] px-4"><option value="en">{{ t('account.languageEnglish') }}</option><option value="km">{{ t('account.languageKhmer') }}</option></select></label>
      </section>

      <div class="flex justify-end">
        <button type="submit" class="inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-[var(--primary-foreground)] transition duration-150 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]">
          <Icon name="heroicons:check" class="h-4 w-4" aria-hidden="true" />{{ t('account.saveProfile') }}
        </button>
      </div>
    </form>
  </div>
</template>
