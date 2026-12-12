<script setup lang="ts">
import type { AdminBook, BookStatus, LocalizedText } from '~/composables/useAdminMock'

interface BookForm {
  sku: string
  isbn: string
  title: LocalizedText
  description: LocalizedText
  authorIds: string[]
  publisherId: string
  categoryIds: string[]
  price: string
  compareAtPrice: string
  cost: string
  stock: string
  lowStockThreshold: string
  pages: string
  language: AdminBook['language']
  format: AdminBook['format']
  publishedAt: string
  status: BookStatus
  featured: boolean
  staffPick: boolean
  seoTitle: LocalizedText
  seoDescription: LocalizedText
  coverColor: string
  coverImage: string
  gallery: string[]
}

definePageMeta({ layout: 'default' })

const route = useRoute()
const router = useRouter()
const { t, locale } = useI18n()
const admin = useAdminMock()
const format = useAdminFormat()
const { addToast } = useAdminToast()
const view = useAdminViewState()
const contentLocale = ref<'en' | 'km'>('en')
const coverFiles = ref<File[]>([])
const galleryFiles = ref<File[]>([])
const errors = ref<Record<string, string>>({})
const routeBookId = computed(() => typeof route.params.id === 'string' ? route.params.id : '')
const isNew = computed(() => routeBookId.value === 'new')
const sourceBook = computed(() => admin.data.value.books.find((book) => book.id === routeBookId.value))

const createForm = (): BookForm => ({
  sku: '',
  isbn: '',
  title: { en: '', km: '' },
  description: { en: '', km: '' },
  authorIds: [],
  publisherId: '',
  categoryIds: [],
  price: '',
  compareAtPrice: '',
  cost: '',
  stock: '0',
  lowStockThreshold: '5',
  pages: '',
  language: 'multi',
  format: 'paperback',
  publishedAt: new Date().toISOString().slice(0, 10),
  status: 'draft',
  featured: false,
  staffPick: false,
  seoTitle: { en: '', km: '' },
  seoDescription: { en: '', km: '' },
  coverColor: '#80513a',
  coverImage: '',
  gallery: [],
})
const formFromBook = (book: AdminBook): BookForm => ({
  sku: book.sku,
  isbn: book.isbn,
  title: { ...book.title },
  description: { ...book.description },
  authorIds: [...book.authorIds],
  publisherId: book.publisherId,
  categoryIds: [...book.categoryIds],
  price: (book.priceUsdCents / 100).toFixed(2),
  compareAtPrice: book.compareAtUsdCents === null ? '' : (book.compareAtUsdCents / 100).toFixed(2),
  cost: (book.costUsdCents / 100).toFixed(2),
  stock: String(book.stock),
  lowStockThreshold: String(book.lowStockThreshold),
  pages: String(book.pages),
  language: book.language,
  format: book.format,
  publishedAt: book.publishedAt,
  status: book.status,
  featured: book.featured,
  staffPick: book.staffPick,
  seoTitle: { ...book.seoTitle },
  seoDescription: { ...book.seoDescription },
  coverColor: book.coverColor,
  coverImage: book.coverImage ?? '',
  gallery: [...(book.gallery ?? [])],
})
const form = ref<BookForm>(sourceBook.value ? formFromBook(sourceBook.value) : createForm())
const initialSnapshot = ref(JSON.stringify(form.value))
const dirty = computed(() => JSON.stringify(form.value) !== initialSnapshot.value)
const unknownBook = computed(() => !isNew.value && !sourceBook.value)
const authorOptions = computed(() => admin.data.value.authors.map((author) => ({
  ...author,
  label: locale.value === 'km' ? author.name.km : author.name.en,
})))
const categoryOptions = computed(() => admin.data.value.categories.map((category) => ({
  ...category,
  label: locale.value === 'km' ? category.name.km : category.name.en,
})))
const publisherOptions = computed(() => admin.data.value.publishers.map((publisher) => ({
  ...publisher,
  label: locale.value === 'km' ? publisher.name.km : publisher.name.en,
})))
const languageOptions = computed(() => [
  { value: 'en', label: t('books.languageEnglish') },
  { value: 'km', label: t('books.languageKhmer') },
  { value: 'multi', label: t('books.languageMulti') },
])
const formatOptions = computed(() => [
  { value: 'paperback', label: t('books.formatPaperback') },
  { value: 'hardcover', label: t('books.formatHardcover') },
  { value: 'ebook', label: t('books.formatEbook') },
])
const statusOptions = computed(() => [
  { value: 'draft', label: t('status.draft') },
  { value: 'published', label: t('status.published') },
])
const previewTitle = computed(() => form.value.title[contentLocale.value] || t('books.previewTitle'))
const previewAuthors = computed(() => form.value.authorIds
  .map((id) => authorOptions.value.find((author) => author.id === id)?.label)
  .filter((name) => name !== undefined)
  .join(', '))
const coverPreview = computed(() => form.value.coverImage)

watch(routeBookId, () => {
  form.value = sourceBook.value ? formFromBook(sourceBook.value) : createForm()
  initialSnapshot.value = JSON.stringify(form.value)
  errors.value = {}
}, { immediate: true })

const updateIds = (ids: string[], id: string, checked: boolean) => {
  if (checked) return ids.includes(id) ? ids : [...ids, id]
  return ids.filter((value) => value !== id)
}
const setAuthors = (id: string, checked: boolean) => { form.value.authorIds = updateIds(form.value.authorIds, id, checked) }
const setCategories = (id: string, checked: boolean) => { form.value.categoryIds = updateIds(form.value.categoryIds, id, checked) }
const fileToDataUrl = (file: File) => new Promise<string>((resolve, reject) => {
  const reader = new FileReader()
  reader.onload = () => {
    if (typeof reader.result === 'string') resolve(reader.result)
    else reject(new Error(t('books.imageReadFailed')))
  }
  reader.onerror = () => reject(reader.error ?? new Error(t('books.imageReadFailed')))
  reader.readAsDataURL(file)
})
const setCover = async (files: File[]) => {
  const file = files[0]
  if (!file) return
  try {
    form.value.coverImage = await fileToDataUrl(file)
  } catch (error) {
    addToast(error instanceof Error ? error.message : t('books.imageReadFailed'), 'error')
  }
}
const setGallery = async (files: File[]) => {
  if (!files.length) return
  try {
    form.value.gallery = await Promise.all(files.map(fileToDataUrl))
  } catch (error) {
    addToast(error instanceof Error ? error.message : t('books.imageReadFailed'), 'error')
  }
}
const validate = () => {
  const nextErrors: Record<string, string> = {}
  if (!form.value.sku.trim()) nextErrors.sku = t('books.validation.sku')
  if (!form.value.isbn.trim()) nextErrors.isbn = t('books.validation.isbn')
  if (!form.value.title.en.trim() || !form.value.title.km.trim()) nextErrors.title = t('books.validation.title')
  if (!form.value.authorIds.length) nextErrors.authors = t('books.validation.authors')
  if (!form.value.categoryIds.length) nextErrors.categories = t('books.validation.categories')
  if (!form.value.publisherId) nextErrors.publisherId = t('books.validation.publisher')
  const price = Number(form.value.price)
  if (!form.value.price.trim() || !Number.isFinite(price) || price < 0) nextErrors.price = t('books.validation.price')
  const compareAtPrice = Number(form.value.compareAtPrice)
  if (form.value.compareAtPrice && (!Number.isFinite(compareAtPrice) || compareAtPrice < 0)) nextErrors.compareAtPrice = t('books.validation.price')
  const cost = Number(form.value.cost)
  if (form.value.cost && (!Number.isFinite(cost) || cost < 0)) nextErrors.cost = t('books.validation.price')
  const stock = Number(form.value.stock)
  if (!Number.isInteger(stock) || stock < 0) nextErrors.stock = t('books.validation.stock')
  const threshold = Number(form.value.lowStockThreshold)
  if (!Number.isInteger(threshold) || threshold < 0) nextErrors.lowStockThreshold = t('books.validation.threshold')
  const pages = Number(form.value.pages)
  if (form.value.pages && (!Number.isInteger(pages) || pages < 1)) nextErrors.pages = t('books.validation.pages')
  errors.value = nextErrors
  return Object.keys(nextErrors).length === 0
}
const buildBook = (id: string): AdminBook => {
  const cents = (value: string) => Math.round(Number(value || '0') * 100)
  return {
    id,
    sku: form.value.sku.trim(),
    isbn: form.value.isbn.trim(),
    title: { ...form.value.title },
    description: { ...form.value.description },
    authorIds: [...form.value.authorIds],
    publisherId: form.value.publisherId,
    categoryIds: [...form.value.categoryIds],
    priceUsdCents: cents(form.value.price),
    compareAtUsdCents: form.value.compareAtPrice ? cents(form.value.compareAtPrice) : null,
    costUsdCents: cents(form.value.cost),
    stock: Number(form.value.stock),
    lowStockThreshold: Number(form.value.lowStockThreshold),
    pages: Number(form.value.pages || '0'),
    language: form.value.language,
    format: form.value.format,
    publishedAt: form.value.publishedAt,
    coverColor: form.value.coverColor,
    coverImage: form.value.coverImage || undefined,
    gallery: [...form.value.gallery],
    status: form.value.status,
    featured: form.value.featured,
    staffPick: form.value.staffPick,
    sold: sourceBook.value?.sold ?? 0,
    seoTitle: { ...form.value.seoTitle },
    seoDescription: { ...form.value.seoDescription },
  }
}
const save = async (addAnother = false) => {
  if (!validate()) return
  const existing = sourceBook.value
  if (!isNew.value && !existing) return
  const book = buildBook(existing?.id ?? `book-${crypto.randomUUID()}`)
  if (existing) Object.assign(existing, book)
  else admin.data.value.books.unshift(book)

  addToast(t(existing ? 'books.updateSuccess' : 'books.createSuccess'), 'success')
  if (addAnother) {
    form.value = createForm()
    initialSnapshot.value = JSON.stringify(form.value)
    errors.value = {}
    await router.replace('/books/new')
    return
  }

  initialSnapshot.value = JSON.stringify(form.value)
  if (isNew.value) await router.replace(`/books/${book.id}`)
}
const discard = async () => {
  if (dirty.value && !window.confirm(t('common.unsavedChanges'))) return
  if (isNew.value) await router.push('/books')
  else if (sourceBook.value) {
    form.value = formFromBook(sourceBook.value)
    initialSnapshot.value = JSON.stringify(form.value)
    errors.value = {}
  } else {
    await router.push('/books')
  }
}
const saveCurrent = () => save()

onBeforeRouteLeave(() => {
  if (dirty.value && !window.confirm(t('common.unsavedChanges'))) return false
})

useHead(() => ({
  title: `${t(isNew.value ? 'books.newBook' : 'books.editBook')} | ${t('app.name')}`,
}))
</script>

<template>
  <div :lang="locale === 'km' ? 'km' : 'en'" class="leading-6 tracking-normal">
    <AdminPageHeader :title="t(isNew ? 'books.newBook' : 'books.editBook')" :description="t('books.formDescription')">
      <template #actions>
        <button type="button" class="h-10 rounded-lg border border-[var(--border)] px-4 text-sm font-semibold hover:bg-[var(--cream)]" @click="discard">{{ t('books.discard') }}</button>
        <button type="button" class="h-10 rounded-lg border border-[var(--border)] px-4 text-sm font-semibold hover:bg-[var(--cream)]" @click="save(true)">{{ t('common.saveAndAddAnother') }}</button>
        <button type="button" class="h-10 rounded-lg bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--primary-foreground)] hover:opacity-90" @click="saveCurrent">{{ t('common.save') }}</button>
      </template>
    </AdminPageHeader>

    <AdminPageState :state="view.status" @retry="view.retry">
      <AdminEmptyState v-if="unknownBook" :title="t('books.notFound')" :description="t('books.notFoundDescription')">
        <template #action>
        <NuxtLink to="/books" class="mt-4 inline-flex h-10 items-center rounded-lg bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--primary-foreground)]">{{ t('books.backToBooks') }}</NuxtLink>
        </template>
      </AdminEmptyState>
      <div v-else class="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.7fr)]">
        <form class="grid min-w-0 gap-5" @submit.prevent="save()">
          <section class="grid gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm sm:grid-cols-2">
            <AdminFormField id="book-sku" :label="t('common.sku')" :error="errors.sku" required>
              <AdminInput id="book-sku" v-model="form.sku" :invalid="Boolean(errors.sku)" />
            </AdminFormField>
            <AdminFormField id="book-isbn" :label="t('common.isbn')" :error="errors.isbn" required>
              <AdminInput id="book-isbn" v-model="form.isbn" :invalid="Boolean(errors.isbn)" />
            </AdminFormField>
          </section>

          <section class="grid min-w-0 gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <h2 class="font-serif text-lg font-semibold">{{ t('books.localizedContent') }}</h2>
              <AdminTabs v-model="contentLocale" :tabs="[{ id: 'en', label: t('books.englishContent') }, { id: 'km', label: t('books.khmerContent') }]" :label="t('books.contentLanguage')" />
            </div>
            <AdminFormField :id="`book-title-${contentLocale}`" :label="t('common.title')" :error="errors.title" required>
              <AdminInput :id="`book-title-${contentLocale}`" v-model="form.title[contentLocale]" :invalid="Boolean(errors.title)" />
            </AdminFormField>
            <AdminFormField :id="`book-description-${contentLocale}`" :label="t('common.description')">
              <AdminRichTextEditor :id="`book-description-${contentLocale}`" v-model="form.description[contentLocale]" :label="t('common.description')" />
            </AdminFormField>
          </section>

          <section class="grid min-w-0 gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm sm:grid-cols-2">
            <fieldset class="grid min-w-0 gap-2">
              <legend class="text-sm font-semibold">{{ t('common.author') }}</legend>
              <label v-for="author in authorOptions" :key="author.id" class="flex min-w-0 items-center gap-2 text-sm">
                <input type="checkbox" :checked="form.authorIds.includes(author.id)" @change="setAuthors(author.id, ($event.target as HTMLInputElement).checked)" />
                <span class="truncate">{{ author.label }}</span>
              </label>
              <p v-if="errors.authors" class="text-xs text-[var(--error)]" role="alert">{{ errors.authors }}</p>
            </fieldset>
            <AdminFormField id="book-publisher" :label="t('common.publisher')" :error="errors.publisherId" required>
              <AdminSelect id="book-publisher" v-model="form.publisherId" :options="[{ value: '', label: t('books.selectPublisher') }, ...publisherOptions.map((publisher) => ({ value: publisher.id, label: publisher.label }))]" :invalid="Boolean(errors.publisherId)" />
            </AdminFormField>
            <fieldset class="grid min-w-0 gap-2 sm:col-span-2">
              <legend class="text-sm font-semibold">{{ t('common.category') }}</legend>
              <div class="grid gap-2 sm:grid-cols-2">
                <label v-for="category in categoryOptions" :key="category.id" class="flex min-w-0 items-center gap-2 text-sm">
                  <input type="checkbox" :checked="form.categoryIds.includes(category.id)" @change="setCategories(category.id, ($event.target as HTMLInputElement).checked)" />
                  <span class="truncate">{{ category.label }}</span>
                </label>
              </div>
              <p v-if="errors.categories" class="text-xs text-[var(--error)]" role="alert">{{ errors.categories }}</p>
            </fieldset>
          </section>

          <section class="grid gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm sm:grid-cols-2 xl:grid-cols-3">
            <AdminFormField id="book-price" :label="t('common.priceUsd')" :error="errors.price" required>
              <AdminInput id="book-price" v-model="form.price" type="number" placeholder="0.00" :invalid="Boolean(errors.price)" />
            </AdminFormField>
            <AdminFormField id="book-compare-price" :label="t('common.compareAtPrice')" :error="errors.compareAtPrice">
              <AdminInput id="book-compare-price" v-model="form.compareAtPrice" type="number" placeholder="0.00" :invalid="Boolean(errors.compareAtPrice)" />
            </AdminFormField>
            <AdminFormField id="book-cost" :label="t('common.costUsd')" :error="errors.cost">
              <AdminInput id="book-cost" v-model="form.cost" type="number" placeholder="0.00" :invalid="Boolean(errors.cost)" />
            </AdminFormField>
            <AdminFormField id="book-stock" :label="t('common.stock')" :error="errors.stock" required>
              <AdminInput id="book-stock" v-model="form.stock" type="number" :invalid="Boolean(errors.stock)" />
            </AdminFormField>
            <AdminFormField id="book-low-stock" :label="t('common.lowStockThreshold')" :error="errors.lowStockThreshold">
              <AdminInput id="book-low-stock" v-model="form.lowStockThreshold" type="number" :invalid="Boolean(errors.lowStockThreshold)" />
            </AdminFormField>
            <AdminFormField id="book-pages" :label="t('common.pages')" :error="errors.pages">
              <AdminInput id="book-pages" v-model="form.pages" type="number" :invalid="Boolean(errors.pages)" />
            </AdminFormField>
            <AdminFormField id="book-language" :label="t('common.language')">
              <AdminSelect id="book-language" v-model="form.language" :options="languageOptions" />
            </AdminFormField>
            <AdminFormField id="book-format" :label="t('common.format')">
              <AdminSelect id="book-format" v-model="form.format" :options="formatOptions" />
            </AdminFormField>
            <AdminFormField id="book-published-date" :label="t('common.publishedDate')">
              <AdminInput id="book-published-date" v-model="form.publishedAt" type="date" />
            </AdminFormField>
          </section>

          <section class="grid gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm sm:grid-cols-2">
            <AdminFormField id="book-cover" :label="t('books.coverImage')">
              <AdminFileUpload v-model="coverFiles" @update:model-value="setCover" />
            </AdminFormField>
            <AdminFormField id="book-gallery" :label="t('books.galleryImages')">
              <AdminFileUpload v-model="galleryFiles" multiple @update:model-value="setGallery" />
            </AdminFormField>
          </section>

          <section class="grid gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm sm:grid-cols-2">
            <AdminFormField id="book-status" :label="t('common.status')">
              <AdminSelect id="book-status" v-model="form.status" :options="statusOptions" />
            </AdminFormField>
            <div class="grid content-center gap-3">
              <AdminSwitch v-model="form.featured" :label="t('books.featured')" />
              <AdminSwitch v-model="form.staffPick" :label="t('books.staffPick')" />
            </div>
          </section>

          <section class="grid gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
            <h2 class="font-serif text-lg font-semibold">{{ t('books.seo') }}</h2>
            <AdminTabs v-model="contentLocale" :tabs="[{ id: 'en', label: t('books.englishContent') }, { id: 'km', label: t('books.khmerContent') }]" :label="t('books.contentLanguage')" />
            <AdminFormField :id="`book-seo-title-${contentLocale}`" :label="t('common.seoTitle')">
              <AdminInput :id="`book-seo-title-${contentLocale}`" v-model="form.seoTitle[contentLocale]" />
            </AdminFormField>
            <AdminFormField :id="`book-seo-description-${contentLocale}`" :label="t('common.seoDescription')">
              <AdminTextarea :id="`book-seo-description-${contentLocale}`" v-model="form.seoDescription[contentLocale]" :rows="3" />
            </AdminFormField>
          </section>
        </form>

        <aside class="grid content-start gap-4 xl:sticky xl:top-20 xl:self-start">
          <section class="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
            <h2 class="font-serif text-lg font-semibold">{{ t('books.livePreview') }}</h2>
            <article class="mt-4 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface-raised)]">
              <div class="grid h-52 place-items-center overflow-hidden" :style="{ backgroundColor: form.coverColor }">
                <img v-if="coverPreview" :src="coverPreview" :alt="t('books.coverPreviewAlt')" class="h-full w-full object-cover" />
                <span v-else class="max-w-48 px-5 text-center font-serif text-2xl font-semibold text-white">{{ previewTitle }}</span>
              </div>
              <div class="grid gap-2 p-4">
                <AdminBadge :status="form.status" />
                <h3 class="font-serif text-xl font-semibold">{{ previewTitle }}</h3>
                <p class="text-sm text-[var(--text-muted)]">{{ previewAuthors || t('books.previewAuthor') }}</p>
                <p class="text-lg font-bold tabular-nums">{{ format.formatMoney(Math.round(Number(form.price || '0') * 100), 'USD') }}</p>
              </div>
            </article>
          </section>
          <section class="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
            <h2 class="font-serif text-lg font-semibold">{{ t('books.uploadNoteTitle') }}</h2>
            <p class="mt-2 text-sm leading-6 text-[var(--text-muted)]">{{ t('books.uploadNote') }}</p>
          </section>
        </aside>
      </div>
    </AdminPageState>
  </div>
</template>
