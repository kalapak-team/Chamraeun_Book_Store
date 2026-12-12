<script setup lang="ts">
import type { AdminBook, BookStatus } from '~/composables/useAdminMock'

definePageMeta({ layout: 'default' })

const { t, locale } = useI18n()
const { data } = useAdminMock()
const { formatMoney } = useAdminFormat()
const { addToast } = useAdminToast()
const view = useAdminViewState()
const selectedCategory = ref('all')
const selectedStatus = ref('all')
const selectedStock = ref('all')
const importInput = ref<HTMLInputElement | null>(null)

const localized = (value: { en: string; km: string }) => locale.value === 'km' ? value.km : value.en
const categoryOptions = computed(() => [
  { value: 'all', label: t('common.all') },
  ...data.value.categories.map((category) => ({ value: category.id, label: localized(category.name) })),
])
const statusOptions = computed(() => [
  { value: 'all', label: t('common.all') },
  { value: 'published', label: t('status.published') },
  { value: 'draft', label: t('status.draft') },
])
const stockOptions = computed(() => [
  { value: 'all', label: t('common.all') },
  { value: 'inStock', label: t('books.inStock') },
  { value: 'lowStock', label: t('books.lowStock') },
  { value: 'outOfStock', label: t('books.outOfStock') },
])
const filteredBooks = computed(() => data.value.books.filter((book) => {
  const categoryMatches = selectedCategory.value === 'all' || book.categoryIds.includes(selectedCategory.value)
  const statusMatches = selectedStatus.value === 'all' || book.status === selectedStatus.value
  const stockMatches = selectedStock.value === 'all'
    || (selectedStock.value === 'outOfStock' && book.stock === 0)
    || (selectedStock.value === 'lowStock' && book.stock > 0 && book.stock <= book.lowStockThreshold)
    || (selectedStock.value === 'inStock' && book.stock > book.lowStockThreshold)
  return categoryMatches && statusMatches && stockMatches
}))
const rows = computed(() => filteredBooks.value.map((book) => {
  const authors = book.authorIds
    .map((id) => data.value.authors.find((author) => author.id === id))
    .filter((author) => author !== undefined)
    .map((author) => localized(author.name))
  const categories = book.categoryIds
    .map((id) => data.value.categories.find((category) => category.id === id))
    .filter((category) => category !== undefined)
    .map((category) => localized(category.name))
  const stockLevel = book.stock === 0 ? t('books.outOfStock') : book.stock <= book.lowStockThreshold ? t('books.lowStock') : t('books.inStock')
  return {
    id: book.id,
    cover: localized(book.title),
    title: localized(book.title),
    author: authors.join(', '),
    category: categories.join(', '),
    price: book.priceUsdCents,
    stock: book.stock,
    lowStockThreshold: book.lowStockThreshold,
    stockLevel,
    status: book.status,
    sold: book.sold,
    coverColor: book.coverColor,
  }
}))
const columns = computed(() => [
  { key: 'cover', label: t('common.cover'), sortable: false },
  { key: 'title', label: t('common.title'), sortable: true },
  { key: 'author', label: t('common.author'), sortable: true },
  { key: 'category', label: t('common.category'), sortable: true },
  { key: 'price', label: t('common.price'), sortable: true, format: (value: string | number | boolean | null) => formatMoney(Number(value), 'USD') },
  { key: 'stock', label: t('common.stock'), sortable: true },
  { key: 'status', label: t('common.status'), status: true },
  { key: 'sold', label: t('common.sold'), sortable: true },
])

const escapeCsv = (value: string) => `"${value.replaceAll('"', '""')}"`
const exportCsv = () => {
  const header = ['sku', 'isbn', 'title_en', 'title_km', 'price_usd', 'stock', 'status']
  const records = filteredBooks.value.map((book) => [
    book.sku,
    book.isbn,
    book.title.en,
    book.title.km,
    (book.priceUsdCents / 100).toFixed(2),
    String(book.stock),
    book.status,
  ])
  const content = [header, ...records].map((record) => record.map(escapeCsv).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'books.csv'
  link.click()
  URL.revokeObjectURL(url)
}

const parseCsvLine = (line: string) => {
  const cells: string[] = []
  let cell = ''
  let quoted = false
  for (let index = 0; index < line.length; index += 1) {
    const character = line[index]
    if (character === '"' && line[index + 1] === '"' && quoted) {
      cell += '"'
      index += 1
    } else if (character === '"') {
      quoted = !quoted
    } else if (character === ',' && !quoted) {
      cells.push(cell)
      cell = ''
    } else {
      cell += character
    }
  }
  cells.push(cell)
  return cells
}
const newBookFromCsv = (values: Record<string, string>, index: number): AdminBook => {
  const price = Number(values.price_usd)
  const stock = Number(values.stock)
  if (!values.sku || !values.isbn || !values.title_en || !Number.isFinite(price) || price < 0 || !Number.isInteger(stock) || stock < 0) {
    throw new Error(t('books.importInvalidRow', { row: index + 2 }))
  }
  const titleEn = values.title_en.trim()
  const titleKm = values.title_km.trim() || titleEn
  const firstAuthor = data.value.authors[0]
  const firstPublisher = data.value.publishers[0]
  const firstCategory = data.value.categories[0]
  if (!firstAuthor || !firstPublisher || !firstCategory) throw new Error(t('books.importUnavailable'))
  const id = `book-${crypto.randomUUID()}`
  return {
    id,
    sku: values.sku.trim(),
    isbn: values.isbn.trim(),
    title: { en: titleEn, km: titleKm },
    description: { en: '', km: '' },
    authorIds: [firstAuthor.id],
    publisherId: firstPublisher.id,
    categoryIds: [firstCategory.id],
    priceUsdCents: Math.round(price * 100),
    compareAtUsdCents: null,
    costUsdCents: 0,
    stock,
    lowStockThreshold: 5,
    pages: 0,
    language: 'multi',
    format: 'paperback',
    publishedAt: new Date().toISOString().slice(0, 10),
    coverColor: '#80513a',
    status: values.status === 'published' ? 'published' : 'draft',
    featured: false,
    staffPick: false,
    sold: 0,
    seoTitle: { en: titleEn, km: titleKm },
    seoDescription: { en: '', km: '' },
  }
}
const importCsv = async (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  try {
    const lines = (await file.text()).replace(/^\uFEFF/, '').split(/\r?\n/).filter((line) => line.trim())
    if (lines.length < 2) throw new Error(t('books.importEmpty'))
    const headers = parseCsvLine(lines[0]).map((header) => header.trim().toLowerCase())
    const requiredHeaders = ['sku', 'isbn', 'title_en', 'title_km', 'price_usd', 'stock', 'status']
    if (requiredHeaders.some((header) => !headers.includes(header))) throw new Error(t('books.importHeaders'))
    const imported = lines.slice(1).map((line, index) => {
      const values: Record<string, string> = {}
      for (const [cellIndex, value] of parseCsvLine(line).entries()) values[headers[cellIndex] ?? ''] = value.trim()
      return newBookFromCsv(values, index)
    })
    const existingSkus = new Set(data.value.books.map((book) => book.sku.toLowerCase()))
    if (imported.some((book) => existingSkus.has(book.sku.toLowerCase()))) throw new Error(t('books.importDuplicate'))
    data.value.books.unshift(...imported)
    addToast(t('books.importSuccess', { count: imported.length }), 'success')
  } catch (error) {
    const message = error instanceof Error ? error.message : t('books.importFailed')
    addToast(message, 'error')
  }
}

const changeSelected = (ids: string[], status: BookStatus, clearSelection: () => void) => {
  for (const book of data.value.books) {
    if (ids.includes(book.id)) book.status = status
  }
  clearSelection()
  addToast(t('books.bulkStatusSuccess', { status: t(`status.${status}`) }), 'success')
}
const deleteSelected = (ids: string[], clearSelection: () => void) => {
  if (!window.confirm(t('books.confirmDelete', { count: ids.length }))) return
  data.value.books = data.value.books.filter((book) => !ids.includes(book.id))
  clearSelection()
  addToast(t('books.deleteSuccess', { count: ids.length }), 'success')
}
const assignCategory = (ids: string[], categoryId: string, clearSelection: () => void) => {
  if (!categoryId) return
  for (const book of data.value.books) {
    if (ids.includes(book.id)) book.categoryIds = [categoryId]
  }
  clearSelection()
  addToast(t('books.categorySuccess'), 'success')
}
const resetFilters = () => {
  selectedCategory.value = 'all'
  selectedStatus.value = 'all'
  selectedStock.value = 'all'
}

useHead(() => ({ title: `${t('navigation.books')} | ${t('app.name')}` }))
</script>

<template>
  <div>
    <AdminPageHeader :title="t('books.title')" :description="t('books.description')">
      <template #actions>
        <input ref="importInput" type="file" accept=".csv,text/csv" class="sr-only" :aria-label="t('common.import')" @change="importCsv" />
        <button type="button" class="inline-flex h-10 items-center gap-2 rounded-lg border border-[var(--border)] px-3 text-sm font-semibold hover:bg-[var(--cream)]" @click="importInput?.click()">
          <Icon name="heroicons:arrow-up-tray" class="h-4 w-4" aria-hidden="true" />{{ t('common.import') }}
        </button>
        <button type="button" class="inline-flex h-10 items-center gap-2 rounded-lg border border-[var(--border)] px-3 text-sm font-semibold hover:bg-[var(--cream)]" @click="exportCsv">
          <Icon name="heroicons:arrow-down-tray" class="h-4 w-4" aria-hidden="true" />{{ t('common.export') }}
        </button>
        <NuxtLink to="/books/new" class="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--primary-foreground)] hover:opacity-90">
          <Icon name="heroicons:plus" class="h-4 w-4" aria-hidden="true" />{{ t('books.addBook') }}
        </NuxtLink>
      </template>
    </AdminPageHeader>

    <AdminPageState :state="view.status" @retry="view.retry">
      <div class="grid gap-5">
        <section class="grid gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm sm:grid-cols-2 xl:grid-cols-4" :aria-label="t('common.filters')">
          <AdminFormField id="book-category-filter" :label="t('common.category')">
            <AdminSelect id="book-category-filter" v-model="selectedCategory" :options="categoryOptions" />
          </AdminFormField>
          <AdminFormField id="book-status-filter" :label="t('common.status')">
            <AdminSelect id="book-status-filter" v-model="selectedStatus" :options="statusOptions" />
          </AdminFormField>
          <AdminFormField id="book-stock-filter" :label="t('common.stock')">
            <AdminSelect id="book-stock-filter" v-model="selectedStock" :options="stockOptions" />
          </AdminFormField>
          <div class="flex items-end">
            <button type="button" class="h-10 rounded-lg px-3 text-sm font-semibold text-[var(--text-muted)] hover:bg-[var(--cream)] hover:text-[var(--text)]" @click="resetFilters">
              {{ t('common.clearFilters') }}
            </button>
          </div>
        </section>

        <AdminDataTable
          :rows="rows"
          :columns="columns"
          :empty-title="t('books.emptyTitle')"
          :empty-description="t('books.emptyDescription')"
        >
          <template #empty-action>
            <NuxtLink to="/books/new" class="inline-flex h-10 items-center rounded-lg bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--primary-foreground)]">
              {{ t('books.addBook') }}
            </NuxtLink>
          </template>
          <template #cell-cover="{ row }">
            <div class="flex items-center gap-3">
              <span class="grid h-12 w-9 shrink-0 place-items-center overflow-hidden rounded bg-[var(--cream)] text-[9px] font-bold text-white shadow-sm" :style="{ backgroundColor: String(row.coverColor) }">
                {{ String(row.title).slice(0, 2) }}
              </span>
            </div>
          </template>
          <template #cell-stock="{ row }">
            <span class="font-semibold tabular-nums" :class="Number(row.stock) <= Number(row.lowStockThreshold) ? 'text-[var(--error)]' : 'text-[var(--text)]'">
              {{ row.stock }}<span v-if="Number(row.stock) <= Number(row.lowStockThreshold)" class="sr-only"> {{ t('books.lowStock') }}</span>
            </span>
          </template>
          <template #bulk="{ selectedIds, clearSelection }">
            <button type="button" class="rounded-md px-2 py-1 text-xs font-semibold hover:bg-[var(--surface)]" @click="changeSelected(selectedIds, 'published', clearSelection)">{{ t('books.publish') }}</button>
            <button type="button" class="rounded-md px-2 py-1 text-xs font-semibold hover:bg-[var(--surface)]" @click="changeSelected(selectedIds, 'draft', clearSelection)">{{ t('books.unpublish') }}</button>
            <label class="sr-only" for="bulk-category">{{ t('books.changeCategory') }}</label>
            <select id="bulk-category" class="h-8 max-w-40 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 text-xs" @change="assignCategory(selectedIds, ($event.target as HTMLSelectElement).value, clearSelection)">
              <option value="">{{ t('books.changeCategory') }}</option>
              <option v-for="category in data.categories" :key="category.id" :value="category.id">{{ localized(category.name) }}</option>
            </select>
            <button type="button" class="rounded-md px-2 py-1 text-xs font-semibold text-[var(--error)] hover:bg-[var(--surface)]" @click="deleteSelected(selectedIds, clearSelection)">{{ t('common.delete') }}</button>
          </template>
          <template #actions="{ row }">
            <NuxtLink :to="`/books/${row.id}`" class="inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs font-semibold text-[var(--primary)] hover:bg-[var(--cream)]" :aria-label="t('books.editBook')">
              {{ t('common.edit') }}<Icon name="heroicons:chevron-right" class="h-3.5 w-3.5" aria-hidden="true" />
            </NuxtLink>
          </template>
        </AdminDataTable>
      </div>
    </AdminPageState>
  </div>
</template>
