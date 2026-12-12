<script setup lang="ts">
import type { AdminCategory, LocalizedText } from '~/composables/useAdminMock'

interface CategoryForm {
  id: string
  name: LocalizedText
  parentId: string
  icon: string
}

const { t, locale } = useI18n()
const admin = useAdminMock()
const { addToast } = useAdminToast()
const view = useAdminViewState()
const modalOpen = ref(false)
const form = ref<CategoryForm | null>(null)
const draggedId = ref('')
const error = ref('')
const iconOptions = [
  { value: 'heroicons:book-open', key: 'book' },
  { value: 'heroicons:face-smile', key: 'children' },
  { value: 'heroicons:sparkles', key: 'poetry' },
  { value: 'heroicons:light-bulb', key: 'growth' },
  { value: 'heroicons:globe-asia-australia', key: 'travel' },
  { value: 'heroicons:academic-cap', key: 'learning' },
  { value: 'heroicons:heart', key: 'wellbeing' },
]
const localized = (name: LocalizedText) => locale.value === 'km' ? name.km : name.en
const sortedCategories = computed(() => [...admin.data.value.categories].sort((a, b) => a.order - b.order))
const roots = computed(() => sortedCategories.value.filter((category) => !category.parentId))
const childrenOf = (id: string) => sortedCategories.value.filter((category) => category.parentId === id)
const parentOptions = computed(() => [
  { value: '', label: t('categories.noParent') },
  ...sortedCategories.value
    .filter((category) => category.id !== form.value?.id && !isDescendant(category.id, form.value?.id ?? ''))
    .map((category) => ({ value: category.id, label: localized(category.name) })),
])

function isDescendant(candidateId: string, ancestorId: string): boolean {
  if (!ancestorId) return false
  const child = admin.data.value.categories.find((category) => category.id === candidateId)
  if (!child?.parentId) return false
  return child.parentId === ancestorId || isDescendant(child.parentId, ancestorId)
}

const openNew = (parentId = '') => {
  form.value = { id: '', name: { en: '', km: '' }, parentId, icon: iconOptions[0].value }
  error.value = ''
  modalOpen.value = true
}
const openEdit = (category: AdminCategory) => {
  form.value = { id: category.id, name: { ...category.name }, parentId: category.parentId ?? '', icon: category.icon }
  error.value = ''
  modalOpen.value = true
}
const save = () => {
  if (!form.value) return
  if (!form.value.name.en.trim() || !form.value.name.km.trim() || form.value.parentId === form.value.id) {
    error.value = t('categories.validation')
    return
  }
  const existing = admin.data.value.categories.find((category) => category.id === form.value?.id)
  const category: AdminCategory = {
    id: existing?.id ?? `category-${crypto.randomUUID()}`,
    name: { en: form.value.name.en.trim(), km: form.value.name.km.trim() },
    parentId: form.value.parentId || null,
    icon: form.value.icon,
    order: existing?.order ?? admin.data.value.categories.length,
    bookCount: existing?.bookCount ?? 0,
  }
  if (existing) Object.assign(existing, category)
  else admin.data.value.categories.push(category)
  modalOpen.value = false
  addToast(t(existing ? 'categories.updated' : 'categories.created'), 'success')
}
const remove = (category: AdminCategory) => {
  if (childrenOf(category.id).length) {
    addToast(t('categories.hasChildren'), 'error')
    return
  }
  if (!window.confirm(t('categories.confirmDelete', { name: localized(category.name) }))) return
  admin.data.value.categories = admin.data.value.categories.filter((item) => item.id !== category.id)
  for (const book of admin.data.value.books) {
    book.categoryIds = book.categoryIds.filter((id) => id !== category.id)
  }
  addToast(t('categories.deleted'), 'success')
}
const siblings = (category: AdminCategory) => sortedCategories.value.filter((item) => item.parentId === category.parentId)
const reorder = (sourceId: string, targetId: string) => {
  if (!sourceId || sourceId === targetId) return
  const source = admin.data.value.categories.find((item) => item.id === sourceId)
  const target = admin.data.value.categories.find((item) => item.id === targetId)
  if (!source || !target || source.parentId !== target.parentId) return
  const peers = siblings(source)
  const sourceIndex = peers.findIndex((item) => item.id === sourceId)
  const targetIndex = peers.findIndex((item) => item.id === targetId)
  const moved = peers[sourceIndex]
  if (sourceIndex < 0 || targetIndex < 0 || !moved) return
  const reordered = [...peers]
  reordered.splice(sourceIndex, 1)
  reordered.splice(targetIndex, 0, moved)
  reordered.forEach((item, index) => {
    const record = admin.data.value.categories.find((category) => category.id === item.id)
    if (record) record.order = index
  })
  draggedId.value = ''
}
const move = (category: AdminCategory, offset: -1 | 1) => {
  const peers = siblings(category)
  const index = peers.findIndex((item) => item.id === category.id)
  const target = peers[index + offset]
  if (target) reorder(category.id, target.id)
}

useHead(() => ({ title: `${t('navigation.categories')} | ${t('app.name')}` }))
</script>

<template>
  <div>
    <AdminPageHeader :title="t('navigation.categories')" :description="t('categories.description')">
      <template #actions>
        <button type="button" class="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--primary-foreground)] hover:opacity-90" @click="openNew()">
          <Icon name="heroicons:plus" class="h-4 w-4" aria-hidden="true" />{{ t('categories.add') }}
        </button>
      </template>
    </AdminPageHeader>

    <AdminPageState :state="view.status" @retry="view.retry">
      <section v-if="roots.length" class="grid gap-3">
        <article
          v-for="category in roots"
          :key="category.id"
          draggable="true"
          class="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm transition-colors"
          :class="draggedId === category.id ? 'opacity-50' : ''"
          @dragstart="draggedId = category.id"
          @dragover.prevent
          @drop.prevent="reorder(draggedId, category.id)"
        >
          <div class="flex flex-wrap items-center gap-3">
            <Icon :name="category.icon" class="h-5 w-5 shrink-0 text-[var(--gold)]" aria-hidden="true" />
            <div class="min-w-0 flex-1">
              <h2 class="truncate font-semibold">{{ localized(category.name) }}</h2>
              <p class="text-xs text-[var(--text-muted)]">{{ t('categories.bookCount', { count: category.bookCount }) }}</p>
            </div>
            <div class="flex items-center gap-1">
              <button type="button" class="grid h-8 w-8 place-items-center rounded-md hover:bg-[var(--cream)]" :aria-label="t('categories.moveUp', { name: localized(category.name) })" @click="move(category, -1)"><Icon name="heroicons:arrow-up" class="h-4 w-4" aria-hidden="true" /></button>
              <button type="button" class="grid h-8 w-8 place-items-center rounded-md hover:bg-[var(--cream)]" :aria-label="t('categories.moveDown', { name: localized(category.name) })" @click="move(category, 1)"><Icon name="heroicons:arrow-down" class="h-4 w-4" aria-hidden="true" /></button>
              <button type="button" class="rounded-md px-2 py-1 text-xs font-semibold hover:bg-[var(--cream)]" @click="openEdit(category)">{{ t('common.edit') }}</button>
              <button type="button" class="rounded-md px-2 py-1 text-xs font-semibold text-[var(--error)] hover:bg-[var(--cream)]" @click="remove(category)">{{ t('common.delete') }}</button>
              <button type="button" class="rounded-md px-2 py-1 text-xs font-semibold text-[var(--primary)] hover:bg-[var(--cream)]" @click="openNew(category.id)">{{ t('categories.addChild') }}</button>
            </div>
          </div>
          <div v-if="childrenOf(category.id).length" class="mt-4 grid gap-2 border-l-2 border-[var(--gold)]/40 pl-4 sm:ml-8">
            <div
              v-for="child in childrenOf(category.id)"
              :key="child.id"
              draggable="true"
              class="flex flex-wrap items-center gap-3 rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] p-3"
              @dragstart.stop="draggedId = child.id"
              @dragover.prevent
              @drop.prevent.stop="reorder(draggedId, child.id)"
            >
              <Icon :name="child.icon" class="h-4 w-4 shrink-0 text-[var(--gold)]" aria-hidden="true" />
              <span class="min-w-0 flex-1 truncate text-sm font-medium">{{ localized(child.name) }}</span>
              <span class="text-xs text-[var(--text-muted)]">{{ t('categories.bookCount', { count: child.bookCount }) }}</span>
              <button type="button" class="rounded-md px-2 py-1 text-xs font-semibold hover:bg-[var(--cream)]" @click="openEdit(child)">{{ t('common.edit') }}</button>
              <button type="button" class="rounded-md px-2 py-1 text-xs font-semibold text-[var(--error)] hover:bg-[var(--cream)]" @click="remove(child)">{{ t('common.delete') }}</button>
            </div>
          </div>
        </article>
      </section>
      <AdminEmptyState v-else :title="t('categories.emptyTitle')" :description="t('categories.emptyDescription')">
        <template #action><button type="button" class="h-10 rounded-lg bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--primary-foreground)]" @click="openNew()">{{ t('categories.add') }}</button></template>
      </AdminEmptyState>
    </AdminPageState>

    <AdminModal v-model="modalOpen" :title="t(form?.id ? 'categories.edit' : 'categories.add')">
      <form v-if="form" class="grid gap-4" @submit.prevent="save">
        <p v-if="error" class="rounded-lg bg-[var(--error)]/10 p-3 text-sm text-[var(--error)]" role="alert">{{ error }}</p>
        <div class="grid gap-4 sm:grid-cols-2">
          <AdminFormField id="category-name-en" :label="t('people.nameEnglish')" required><AdminInput id="category-name-en" v-model="form.name.en" /></AdminFormField>
          <AdminFormField id="category-name-km" :label="t('people.nameKhmer')" required><AdminInput id="category-name-km" v-model="form.name.km" lang="km" class="tracking-normal leading-6" /></AdminFormField>
        </div>
        <AdminFormField id="category-parent" :label="t('categories.parent')">
          <AdminSelect id="category-parent" v-model="form.parentId" :options="parentOptions" />
        </AdminFormField>
        <AdminFormField id="category-icon" :label="t('categories.icon')">
          <AdminSelect id="category-icon" v-model="form.icon" :options="iconOptions.map((icon) => ({ value: icon.value, label: t(`categories.icons.${icon.key}`) }))" />
        </AdminFormField>
        <div class="flex items-center gap-2 rounded-lg border border-[var(--border)] p-3"><Icon :name="form.icon" class="h-5 w-5 text-[var(--gold)]" aria-hidden="true" /><span class="text-sm">{{ t('categories.iconPreview') }}</span></div>
        <div class="flex justify-end gap-2">
          <button type="button" class="h-10 rounded-lg border border-[var(--border)] px-4 text-sm font-semibold" @click="modalOpen = false">{{ t('common.cancel') }}</button>
          <button type="submit" class="h-10 rounded-lg bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--primary-foreground)]">{{ t('common.save') }}</button>
        </div>
      </form>
    </AdminModal>
  </div>
</template>
