<script setup lang="ts">
import type { AdminBanner, LocalizedText } from '~/composables/useAdminMock'

interface BannerForm {
  id: string
  title: LocalizedText
  image: string
  position: AdminBanner['position']
  link: string
  startsAt: string
  endsAt: string
  active: boolean
  color: string
}

definePageMeta({ layout: 'default' })

const { t, locale } = useI18n()
const admin = useAdminMock()
const { formatDate } = useAdminFormat()
const { addToast } = useAdminToast()
const view = useAdminViewState()
const modalOpen = ref(false)
const form = ref<BannerForm | null>(null)
const imageFiles = ref<File[]>([])
const error = ref('')
const positionOptions = computed(() => ['hero', 'sidebar', 'footer'].map((position) => ({ value: position, label: t(`banners.positions.${position}`) })))
const columns = computed(() => [
  { key: 'title', label: t('common.title'), sortable: true },
  { key: 'position', label: t('banners.position'), sortable: true },
  { key: 'link', label: t('banners.link') },
  { key: 'schedule', label: t('banners.schedule') },
  { key: 'status', label: t('common.status'), status: true },
])
const rows = computed(() => admin.data.value.banners.map((banner) => ({
  id: banner.id,
  title: locale.value === 'km' ? banner.title.km : banner.title.en,
  position: t(`banners.positions.${banner.position}`),
  link: banner.link,
  schedule: `${formatDate(banner.startsAt)} – ${formatDate(banner.endsAt)}`,
  status: banner.active ? 'active' : 'inactive',
})))
const promoDays = computed(() => Math.ceil((new Date(`${admin.data.value.settings.promoEndDate}T23:59:59Z`).getTime() - Date.now()) / 86_400_000))

const openNew = () => {
  form.value = {
    id: '',
    title: { en: '', km: '' },
    image: '',
    position: 'hero',
    link: '/books',
    startsAt: new Date().toISOString().slice(0, 10),
    endsAt: admin.data.value.settings.promoEndDate,
    active: true,
    color: '#5a3a22',
  }
  imageFiles.value = []
  error.value = ''
  modalOpen.value = true
}
const openEdit = (id: string) => {
  const banner = admin.data.value.banners.find((item) => item.id === id)
  if (!banner) return
  form.value = {
    id: banner.id,
    title: { ...banner.title },
    image: banner.image ?? '',
    position: banner.position,
    link: banner.link,
    startsAt: banner.startsAt,
    endsAt: banner.endsAt,
    active: banner.active,
    color: banner.color,
  }
  imageFiles.value = []
  error.value = ''
  modalOpen.value = true
}
const setImage = async (files: File[]) => {
  if (!form.value || !files[0]) return
  try {
    const reader = new FileReader()
    form.value.image = await new Promise<string>((resolve, reject) => {
      reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error(t('banners.imageReadFailed')))
      reader.onerror = () => reject(reader.error ?? new Error(t('banners.imageReadFailed')))
      reader.readAsDataURL(files[0])
    })
  } catch (reason) {
    addToast(reason instanceof Error ? reason.message : t('banners.imageReadFailed'), 'error')
  }
}
const save = () => {
  if (!form.value) return
  if (!form.value.title.en.trim() || !form.value.title.km.trim() || !form.value.link.trim() || form.value.startsAt > form.value.endsAt) {
    error.value = t('banners.validation')
    return
  }
  const existing = admin.data.value.banners.find((item) => item.id === form.value?.id)
  const banner: AdminBanner = {
    id: existing?.id ?? `banner-${crypto.randomUUID()}`,
    title: { en: form.value.title.en.trim(), km: form.value.title.km.trim() },
    image: form.value.image || undefined,
    position: form.value.position,
    link: form.value.link.trim(),
    startsAt: form.value.startsAt,
    endsAt: form.value.endsAt,
    active: form.value.active,
    color: form.value.color,
  }
  if (existing) Object.assign(existing, banner)
  else admin.data.value.banners.unshift(banner)
  modalOpen.value = false
  addToast(t(existing ? 'banners.updated' : 'banners.created'), 'success')
}
const remove = (id: string) => {
  if (!window.confirm(t('banners.confirmDelete'))) return
  admin.data.value.banners = admin.data.value.banners.filter((banner) => banner.id !== id)
  addToast(t('banners.deleted'), 'success')
}

useHead(() => ({ title: `${t('navigation.banners')} | ${t('app.name')}` }))
</script>

<template>
  <div>
    <AdminPageHeader :title="t('navigation.banners')" :description="t('banners.description')">
      <template #actions>
        <button type="button" class="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--primary-foreground)] hover:opacity-90" @click="openNew">
          <Icon name="heroicons:plus" class="h-4 w-4" aria-hidden="true" />{{ t('banners.add') }}
        </button>
      </template>
    </AdminPageHeader>
    <div class="mb-5 flex flex-wrap items-center gap-3 rounded-xl border border-[var(--gold)]/30 bg-[var(--gold)]/10 p-4 text-sm">
      <Icon name="heroicons:clock" class="h-5 w-5 text-[var(--gold)]" aria-hidden="true" />
      <span>{{ t('banners.promoCountdown', { date: formatDate(admin.data.value.settings.promoEndDate), days: Math.max(promoDays, 0) }) }}</span>
    </div>
    <AdminPageState :state="view.status" @retry="view.retry">
      <AdminDataTable :rows="rows" :columns="columns" :selectable="false" :empty-title="t('banners.emptyTitle')" :empty-description="t('banners.emptyDescription')">
        <template #empty-action><button type="button" class="h-10 rounded-lg bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--primary-foreground)]" @click="openNew">{{ t('banners.add') }}</button></template>
        <template #actions="{ row }">
          <div class="flex justify-end gap-1">
            <button type="button" class="rounded-md px-2 py-1 text-xs font-semibold hover:bg-[var(--cream)]" @click="openEdit(row.id)">{{ t('common.edit') }}</button>
            <button type="button" class="rounded-md px-2 py-1 text-xs font-semibold text-[var(--error)] hover:bg-[var(--cream)]" @click="remove(row.id)">{{ t('common.delete') }}</button>
          </div>
        </template>
      </AdminDataTable>
    </AdminPageState>

    <AdminModal v-model="modalOpen" :title="t(form?.id ? 'banners.edit' : 'banners.add')">
      <form v-if="form" class="grid gap-4" @submit.prevent="save">
        <p v-if="error" class="rounded-lg bg-[var(--error)]/10 p-3 text-sm text-[var(--error)]" role="alert">{{ error }}</p>
        <div class="grid gap-4 sm:grid-cols-2">
          <AdminFormField id="banner-title-en" :label="t('people.nameEnglish')" required><AdminInput id="banner-title-en" v-model="form.title.en" /></AdminFormField>
          <AdminFormField id="banner-title-km" :label="t('people.nameKhmer')" required><AdminInput id="banner-title-km" v-model="form.title.km" lang="km" class="tracking-normal leading-6" /></AdminFormField>
        </div>
        <AdminFormField id="banner-image" :label="t('banners.image')"><AdminFileUpload v-model="imageFiles" @update:model-value="setImage" /></AdminFormField>
        <div v-if="form.image" class="overflow-hidden rounded-lg border border-[var(--border)]"><img :src="form.image" :alt="t('banners.imagePreviewAlt')" class="max-h-40 w-full object-cover" /></div>
        <div class="grid gap-4 sm:grid-cols-2">
          <AdminFormField id="banner-position" :label="t('banners.position')"><AdminSelect id="banner-position" v-model="form.position" :options="positionOptions" /></AdminFormField>
          <AdminFormField id="banner-link" :label="t('banners.link')"><AdminInput id="banner-link" v-model="form.link" /></AdminFormField>
          <AdminDatePicker v-model="form.startsAt" id="banner-start" :label="t('common.startDate')" />
          <AdminDatePicker v-model="form.endsAt" id="banner-end" :label="t('common.endDate')" />
          <AdminFormField id="banner-color" :label="t('banners.color')"><AdminInput id="banner-color" v-model="form.color" type="color" /></AdminFormField>
        </div>
        <AdminSwitch v-model="form.active" :label="t('common.active')" />
        <div class="flex justify-end gap-2">
          <button type="button" class="h-10 rounded-lg border border-[var(--border)] px-4 text-sm font-semibold" @click="modalOpen = false">{{ t('common.cancel') }}</button>
          <button type="submit" class="h-10 rounded-lg bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--primary-foreground)]">{{ t('common.save') }}</button>
        </div>
      </form>
    </AdminModal>
  </div>
</template>
