<script setup lang="ts">
interface ProfileForm {
  name: string
  email: string
  language: 'en' | 'km'
  avatar: string
}

definePageMeta({ layout: 'default' })

const { t, setLocale } = useI18n()
const admin = useAdminMock()
const { addToast } = useAdminToast()
const view = useAdminViewState()
const languageCookie = useCookie<'en' | 'km'>('chamraeun-admin-locale', { default: () => 'en', sameSite: 'lax' })
const avatarFiles = ref<File[]>([])
const form = ref<ProfileForm>({
  name: admin.data.value.profile.name,
  email: admin.data.value.profile.email,
  language: admin.data.value.profile.language,
  avatar: admin.data.value.profile.avatar,
})
const currentPassword = ref('')
const newPassword = ref('')
const confirmPassword = ref('')
const showPassword = ref(false)
const error = ref('')
const passwordError = ref('')
const languageOptions = computed(() => [
  { value: 'en', label: t('languages.english') },
  { value: 'km', label: t('languages.khmer') },
])
const initials = computed(() => form.value.name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part.charAt(0)).join(''))

const readAvatar = async (files: File[]) => {
  if (!files[0]) return
  try {
    const reader = new FileReader()
    form.value.avatar = await new Promise<string>((resolve, reject) => {
      reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error(t('profile.imageReadFailed')))
      reader.onerror = () => reject(reader.error ?? new Error(t('profile.imageReadFailed')))
      reader.readAsDataURL(files[0])
    })
  } catch (reason) {
    addToast(reason instanceof Error ? reason.message : t('profile.imageReadFailed'), 'error')
  }
}
const saveProfile = () => {
  if (!form.value.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.value.email)) {
    error.value = t('profile.validation')
    return
  }
  admin.data.value.profile.name = form.value.name.trim()
  admin.data.value.profile.email = form.value.email.trim()
  admin.data.value.profile.language = form.value.language
  admin.data.value.profile.avatar = form.value.avatar
  languageCookie.value = form.value.language
  setLocale(form.value.language)
  error.value = ''
  addToast(t('profile.saved'), 'success')
}
const changePassword = () => {
  if (newPassword.value.length < 8 || newPassword.value !== confirmPassword.value || !currentPassword.value) {
    passwordError.value = t('profile.passwordValidation')
    return
  }
  currentPassword.value = ''
  newPassword.value = ''
  confirmPassword.value = ''
  passwordError.value = ''
  addToast(t('profile.passwordSaved'), 'success')
}

useHead(() => ({ title: `${t('navigation.profile')} | ${t('app.name')}` }))
</script>

<template>
  <div>
    <AdminPageHeader :title="t('navigation.profile')" :description="t('profile.description')" />
    <AdminPageState :state="view.status" @retry="view.retry">
      <div class="grid max-w-4xl gap-5">
        <form class="grid gap-5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm" @submit.prevent="saveProfile">
          <p v-if="error" class="rounded-lg bg-[var(--error)]/10 p-3 text-sm text-[var(--error)]" role="alert">{{ error }}</p>
          <div class="flex flex-wrap items-center gap-4">
            <img v-if="form.avatar" :src="form.avatar" :alt="t('common.avatarAlt', { name: form.name })" class="h-16 w-16 rounded-full object-cover" />
            <span v-else class="grid h-16 w-16 place-items-center rounded-full bg-[var(--primary)] font-semibold text-[var(--primary-foreground)]">{{ initials }}</span>
            <div class="min-w-[220px] flex-1">
              <p class="mb-2 text-sm font-semibold">{{ t('profile.avatar') }}</p>
              <AdminFileUpload v-model="avatarFiles" @update:model-value="readAvatar" />
            </div>
          </div>
          <div class="grid gap-4 sm:grid-cols-2">
            <AdminFormField id="profile-name" :label="t('common.name')" required><AdminInput id="profile-name" v-model="form.name" /></AdminFormField>
            <AdminFormField id="profile-email" :label="t('common.email')" required><AdminInput id="profile-email" v-model="form.email" type="email" /></AdminFormField>
            <AdminFormField id="profile-language" :label="t('profile.language')"><AdminSelect id="profile-language" v-model="form.language" :options="languageOptions" /></AdminFormField>
          </div>
          <div class="flex justify-end"><button type="submit" class="h-10 rounded-lg bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--primary-foreground)]">{{ t('common.save') }}</button></div>
        </form>

        <form class="grid gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm" @submit.prevent="changePassword">
          <h2 class="font-serif text-lg font-semibold">{{ t('profile.passwordSection') }}</h2>
          <p v-if="passwordError" class="rounded-lg bg-[var(--error)]/10 p-3 text-sm text-[var(--error)]" role="alert">{{ passwordError }}</p>
          <AdminFormField id="profile-current-password" :label="t('profile.currentPassword')" required>
            <AdminInput id="profile-current-password" v-model="currentPassword" :type="showPassword ? 'text' : 'password'" autocomplete="current-password" />
          </AdminFormField>
          <AdminFormField id="profile-new-password" :label="t('profile.newPassword')" required>
            <AdminInput id="profile-new-password" v-model="newPassword" :type="showPassword ? 'text' : 'password'" autocomplete="new-password" />
          </AdminFormField>
          <AdminFormField id="profile-confirm-password" :label="t('profile.confirmPassword')" required>
            <AdminInput id="profile-confirm-password" v-model="confirmPassword" :type="showPassword ? 'text' : 'password'" autocomplete="new-password" />
          </AdminFormField>
          <label class="flex items-center gap-2 text-sm"><input v-model="showPassword" type="checkbox" />{{ t(showPassword ? 'auth.hidePassword' : 'auth.showPassword') }}</label>
          <div class="flex justify-end"><button type="submit" class="h-10 rounded-lg border border-[var(--border)] px-4 text-sm font-semibold hover:bg-[var(--cream)]">{{ t('profile.passwordSection') }}</button></div>
        </form>
      </div>
    </AdminPageState>
  </div>
</template>
