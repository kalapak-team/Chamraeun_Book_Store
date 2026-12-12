<script setup lang="ts">
import type { AdminAuthor, AdminPublisher, LocalizedText } from '~/composables/useAdminMock'

type PeopleKind = 'authors' | 'publishers'
interface PersonForm {
  id: string
  name: LocalizedText
  email: string
  country: string
  bookCount: number
  photo: string
}

const props = defineProps<{ kind: PeopleKind }>()

const { t, locale } = useI18n()
const admin = useAdminMock()
const { addToast } = useAdminToast()
const view = useAdminViewState()
const modalOpen = ref(false)
const photoFiles = ref<File[]>([])
const form = ref<PersonForm | null>(null)
const error = ref('')
const isAuthors = computed(() => props.kind === 'authors')
const records = computed(() => isAuthors.value ? admin.data.value.authors : admin.data.value.publishers)
const title = computed(() => t(`navigation.${props.kind}`))
const columns = computed(() => [
  { key: 'name', label: t('common.name'), sortable: true },
  { key: 'email', label: t('common.email'), sortable: true },
  { key: 'country', label: t('common.country'), sortable: true },
  { key: 'bookCount', label: t('people.booksCount'), sortable: true },
])
const rows = computed(() => records.value.map((person) => ({
  id: person.id,
  name: locale.value === 'km' ? person.name.km : person.name.en,
  email: person.email,
  country: person.country,
  bookCount: person.bookCount,
  photo: isAuthors.value ? (person as AdminAuthor).photo ?? '' : '',
})))

const openNew = () => {
  form.value = { id: '', name: { en: '', km: '' }, email: '', country: 'Cambodia', bookCount: 0, photo: '' }
  error.value = ''
  photoFiles.value = []
  modalOpen.value = true
}
const openEdit = (id: string) => {
  const person = records.value.find((item) => item.id === id)
  if (!person) return
  form.value = {
    id: person.id,
    name: { ...person.name },
    email: person.email,
    country: person.country,
    bookCount: person.bookCount,
    photo: isAuthors.value ? (person as AdminAuthor).photo ?? '' : '',
  }
  error.value = ''
  photoFiles.value = []
  modalOpen.value = true
}
const fileToDataUrl = (file: File) => new Promise<string>((resolve, reject) => {
  const reader = new FileReader()
  reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error(t('people.imageReadFailed')))
  reader.onerror = () => reject(reader.error ?? new Error(t('people.imageReadFailed')))
  reader.readAsDataURL(file)
})
const setPhoto = async (files: File[]) => {
  if (!form.value || !files[0]) return
  try {
    form.value.photo = await fileToDataUrl(files[0])
  } catch (reason) {
    addToast(reason instanceof Error ? reason.message : t('people.imageReadFailed'), 'error')
  }
}
const save = () => {
  if (!form.value) return
  if (!form.value.name.en.trim() || !form.value.name.km.trim() || !form.value.email.includes('@') || !form.value.country.trim()) {
    error.value = t('people.validation')
    return
  }
  const values = {
    id: form.value.id || `person-${crypto.randomUUID()}`,
    name: { en: form.value.name.en.trim(), km: form.value.name.km.trim() },
    email: form.value.email.trim(),
    country: form.value.country.trim(),
    bookCount: form.value.bookCount,
  }
  if (isAuthors.value) {
    const author: AdminAuthor = { ...values, photo: form.value.photo || undefined }
    const index = admin.data.value.authors.findIndex((person) => person.id === form.value?.id)
    if (index >= 0) admin.data.value.authors[index] = author
    else admin.data.value.authors.unshift(author)
  } else {
    const publisher: AdminPublisher = values
    const index = admin.data.value.publishers.findIndex((person) => person.id === form.value?.id)
    if (index >= 0) admin.data.value.publishers[index] = publisher
    else admin.data.value.publishers.unshift(publisher)
  }
  modalOpen.value = false
  addToast(t(form.value.id ? 'people.updated' : 'people.created', { kind: title.value.toLocaleLowerCase() }), 'success')
}
const remove = (id: string) => {
  if (!window.confirm(t('people.confirmDelete'))) return
  if (isAuthors.value) admin.data.value.authors = admin.data.value.authors.filter((person) => person.id !== id)
  else admin.data.value.publishers = admin.data.value.publishers.filter((person) => person.id !== id)
  addToast(t('people.deleted', { kind: title.value.toLocaleLowerCase() }), 'success')
}

useHead(() => ({ title: `${title.value} | ${t('app.name')}` }))
</script>

<template>
  <div>
    <AdminPageHeader :title="title" :description="t('people.description', { kind: title.toLocaleLowerCase() })">
      <template #actions>
        <button type="button" class="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--primary-foreground)] hover:opacity-90" @click="openNew">
          <Icon name="heroicons:plus" class="h-4 w-4" aria-hidden="true" />{{ t('people.add', { kind: title.toLocaleLowerCase() }) }}
        </button>
      </template>
    </AdminPageHeader>
    <AdminPageState :state="view.status" @retry="view.retry">
      <AdminDataTable :rows="rows" :columns="columns" :selectable="false" :empty-title="t('people.emptyTitle', { kind: title.toLocaleLowerCase() })" :empty-description="t('people.emptyDescription')">
        <template #cell-name="{ row }">
          <div class="flex items-center gap-2">
            <img v-if="row.photo" :src="String(row.photo)" :alt="t('common.avatarAlt', { name: row.name })" class="h-8 w-8 rounded-full object-cover" />
            <span v-else class="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[var(--cream)] text-xs font-semibold">{{ String(row.name).slice(0, 1) }}</span>
            <span class="truncate">{{ row.name }}</span>
          </div>
        </template>
        <template #empty-action>
          <button type="button" class="inline-flex h-10 items-center rounded-lg bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--primary-foreground)]" @click="openNew">{{ t('people.add', { kind: title.toLocaleLowerCase() }) }}</button>
        </template>
        <template #actions="{ row }">
          <div class="flex justify-end gap-1">
            <button type="button" class="rounded-md px-2 py-1 text-xs font-semibold hover:bg-[var(--cream)]" @click="openEdit(row.id)">{{ t('common.edit') }}</button>
            <button type="button" class="rounded-md px-2 py-1 text-xs font-semibold text-[var(--error)] hover:bg-[var(--cream)]" @click="remove(row.id)">{{ t('common.delete') }}</button>
          </div>
        </template>
      </AdminDataTable>
    </AdminPageState>

    <AdminModal v-model="modalOpen" :title="t(form?.id ? 'people.edit' : 'people.add', { kind: title.toLocaleLowerCase() })">
      <form v-if="form" class="grid gap-4" @submit.prevent="save">
        <div v-if="error" class="rounded-lg bg-[var(--error)]/10 p-3 text-sm text-[var(--error)]" role="alert">{{ error }}</div>
        <div class="grid gap-4 sm:grid-cols-2">
          <AdminFormField id="person-name-en" :label="t('people.nameEnglish')" required>
            <AdminInput id="person-name-en" v-model="form.name.en" />
          </AdminFormField>
          <AdminFormField id="person-name-km" :label="t('people.nameKhmer')" required>
            <AdminInput id="person-name-km" v-model="form.name.km" lang="km" class="tracking-normal leading-6" />
          </AdminFormField>
        </div>
        <AdminFormField id="person-email" :label="t('common.email')" required>
          <AdminInput id="person-email" v-model="form.email" type="email" />
        </AdminFormField>
        <AdminFormField id="person-country" :label="t('common.country')" required>
          <AdminInput id="person-country" v-model="form.country" />
        </AdminFormField>
        <AdminFormField v-if="isAuthors" id="person-photo" :label="t('people.photo')">
          <AdminFileUpload v-model="photoFiles" @update:model-value="setPhoto" />
        </AdminFormField>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" class="h-10 rounded-lg border border-[var(--border)] px-4 text-sm font-semibold" @click="modalOpen = false">{{ t('common.cancel') }}</button>
          <button type="submit" class="h-10 rounded-lg bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--primary-foreground)]">{{ t('common.save') }}</button>
        </div>
      </form>
    </AdminModal>
  </div>
</template>
