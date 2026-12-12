<script setup lang="ts">
export type AdminCellValue = string | number | boolean | null
export interface AdminTableRow {
  id: string
  [key: string]: AdminCellValue
}
export interface AdminTableColumn {
  key: string
  label: string
  sortable?: boolean
  status?: boolean
  format?: (value: AdminCellValue, row: AdminTableRow) => string
}
export interface AdminTableFilter {
  id: string
  label: string
}

const props = withDefaults(defineProps<{
  rows: AdminTableRow[]
  columns: AdminTableColumn[]
  filters?: AdminTableFilter[]
  filterKey?: string
  selectable?: boolean
  initialPageSize?: number
  emptyTitle?: string
  emptyDescription?: string
}>(), {
  filters: () => [],
  filterKey: '',
  selectable: true,
  initialPageSize: 10,
  emptyTitle: undefined,
  emptyDescription: undefined,
})
const { t } = useI18n()
const search = ref('')
const activeFilter = ref('all')
const sortKey = ref('')
const sortDirection = ref<'asc' | 'desc'>('asc')
const page = ref(1)
const pageSize = ref(props.initialPageSize)
const selectedIds = ref<string[]>([])
const visibleKeys = ref<string[]>([])
const columnsMenuOpen = ref(false)

watch(() => props.columns, (columns) => { visibleKeys.value = columns.map((column) => column.key) }, { immediate: true })
watch([search, activeFilter, pageSize], () => { page.value = 1 })

const visibleColumns = computed(() => props.columns.filter((column) => visibleKeys.value.includes(column.key)))
const filteredRows = computed(() => {
  const query = search.value.trim().toLocaleLowerCase()
  return props.rows.filter((row) => {
    const matchesText = !query || visibleColumns.value.some((column) => String(row[column.key] ?? '').toLocaleLowerCase().includes(query))
    const matchesFilter = !props.filterKey || activeFilter.value === 'all' || String(row[props.filterKey]) === activeFilter.value
    return matchesText && matchesFilter
  })
})
const sortedRows = computed(() => {
  if (!sortKey.value) return filteredRows.value
  return [...filteredRows.value].sort((first, second) => {
    const a = first[sortKey.value]
    const b = second[sortKey.value]
    const result = typeof a === 'number' && typeof b === 'number' ? a - b : String(a ?? '').localeCompare(String(b ?? ''), undefined, { numeric: true })
    return sortDirection.value === 'asc' ? result : -result
  })
})
const pages = computed(() => Math.max(1, Math.ceil(sortedRows.value.length / pageSize.value)))
const pageRows = computed(() => sortedRows.value.slice((page.value - 1) * pageSize.value, page.value * pageSize.value))
const allPageSelected = computed(() => pageRows.value.length > 0 && pageRows.value.every((row) => selectedIds.value.includes(row.id)))
const displayValue = (column: AdminTableColumn, row: AdminTableRow) => column.format?.(row[column.key], row) ?? String(row[column.key] ?? '')

const sort = (key: string) => {
  if (sortKey.value === key) sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
  else {
    sortKey.value = key
    sortDirection.value = 'asc'
  }
}
const toggleRow = (id: string) => {
  selectedIds.value = selectedIds.value.includes(id) ? selectedIds.value.filter((selected) => selected !== id) : [...selectedIds.value, id]
}
const togglePage = () => {
  const currentIds = pageRows.value.map((row) => row.id)
  selectedIds.value = allPageSelected.value
    ? selectedIds.value.filter((id) => !currentIds.includes(id))
    : [...new Set([...selectedIds.value, ...currentIds])]
}
const clearSelection = () => { selectedIds.value = [] }
const toggleColumn = (key: string) => {
  visibleKeys.value = visibleKeys.value.includes(key)
    ? visibleKeys.value.filter((visible) => visible !== key)
    : [...visibleKeys.value, key]
}
</script>

<template>
  <section class="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
    <div class="flex flex-col gap-3 border-b border-[var(--border)] p-4 lg:flex-row lg:items-center">
      <label class="relative min-w-0 flex-1">
        <span class="sr-only">{{ t('common.search') }}</span>
        <Icon name="heroicons:magnifying-glass" class="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" aria-hidden="true" />
        <input v-model="search" type="search" class="h-10 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] pl-9 pr-3 text-sm outline-none focus:border-[var(--gold)] focus:ring-2 focus:ring-[var(--gold)]/20" :placeholder="t('common.search')" :aria-label="t('common.search')" />
      </label>
      <div v-if="filters.length" class="flex min-w-0 gap-1 overflow-x-auto">
        <button v-for="filter in filters" :key="filter.id" type="button" class="shrink-0 rounded-full px-3 py-2 text-xs font-semibold transition-colors" :class="activeFilter === filter.id ? 'bg-[var(--primary)] text-[var(--primary-foreground)]' : 'bg-[var(--cream)] text-[var(--text-muted)] hover:text-[var(--text)]'" @click="activeFilter = filter.id">
          {{ filter.label }}
        </button>
      </div>
      <div class="relative self-start lg:self-auto">
        <button type="button" class="inline-flex h-10 items-center gap-2 rounded-lg border border-[var(--border)] px-3 text-sm font-medium hover:bg-[var(--cream)]" :aria-expanded="columnsMenuOpen" :aria-label="t('common.columns')" @click="columnsMenuOpen = !columnsMenuOpen">
          <Icon name="heroicons:adjustments-horizontal" class="h-4 w-4" aria-hidden="true" />{{ t('common.columns') }}
        </button>
        <div v-if="columnsMenuOpen" class="absolute right-0 top-full z-[var(--z-index-dropdown)] mt-2 grid min-w-48 gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] p-3 shadow-lg">
          <label v-for="column in columns" :key="column.key" class="flex items-center gap-2 text-xs">
            <input type="checkbox" :checked="visibleKeys.includes(column.key)" @change="toggleColumn(column.key)" />
            {{ column.label }}
          </label>
        </div>
      </div>
    </div>

    <div v-if="selectable && selectedIds.length" class="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--cream)] px-4 py-3">
      <span class="text-sm font-semibold">{{ t('common.selected', { count: selectedIds.length }) }}</span>
      <div class="flex flex-wrap items-center gap-2">
        <slot name="bulk" :selected-ids="selectedIds" :clear-selection="clearSelection" />
        <button type="button" class="text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text)]" @click="clearSelection">{{ t('common.clearSelection') }}</button>
      </div>
    </div>

    <div v-if="pageRows.length" class="hidden overflow-x-auto md:block">
      <table class="w-full min-w-[700px] text-left text-sm">
        <thead class="sticky top-0 z-10 bg-[var(--surface-raised)] text-xs text-[var(--text-muted)]">
          <tr class="border-b border-[var(--border)]">
            <th v-if="selectable" scope="col" class="w-10 px-4 py-3">
              <input type="checkbox" :checked="allPageSelected" :aria-label="t('common.selectPage')" @change="togglePage" />
            </th>
            <th v-for="column in visibleColumns" :key="column.key" scope="col" class="whitespace-nowrap px-4 py-3 font-semibold">
              <button v-if="column.sortable" type="button" class="inline-flex items-center gap-1 hover:text-[var(--text)]" :aria-label="t('common.sortBy', { label: column.label })" @click="sort(column.key)">
                {{ column.label }}
                <Icon :name="sortKey === column.key ? (sortDirection === 'asc' ? 'heroicons:chevron-up' : 'heroicons:chevron-down') : 'heroicons:chevron-up-down'" class="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span v-else>{{ column.label }}</span>
            </th>
            <th v-if="$slots.actions" scope="col" class="px-4 py-3 text-right font-semibold">{{ t('common.actions') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in pageRows" :key="row.id" class="h-11 border-b border-[var(--border)] last:border-0 hover:bg-[var(--cream)]/60">
            <td v-if="selectable" class="px-4 py-2">
              <input type="checkbox" :checked="selectedIds.includes(row.id)" :aria-label="t('common.selectRow', { name: String(row.name ?? row.id) })" @change="toggleRow(row.id)" />
            </td>
            <td v-for="column in visibleColumns" :key="column.key" class="max-w-72 px-4 py-2">
              <slot :name="`cell-${column.key}`" :row="row" :value="row[column.key]">
                <AdminBadge v-if="column.status" :status="String(row[column.key])" />
                <span v-else class="block truncate">{{ displayValue(column, row) }}</span>
              </slot>
            </td>
            <td v-if="$slots.actions" class="px-4 py-2 text-right"><slot name="actions" :row="row" /></td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="pageRows.length" class="grid gap-3 p-3 md:hidden">
      <article v-for="row in pageRows" :key="row.id" class="rounded-lg border border-[var(--border)] p-3">
        <div class="flex items-start gap-3">
          <input v-if="selectable" type="checkbox" class="mt-1" :checked="selectedIds.includes(row.id)" :aria-label="t('common.selectRow', { name: String(row.name ?? row.id) })" @change="toggleRow(row.id)" />
          <dl class="grid min-w-0 flex-1 gap-2">
            <div v-for="(column, index) in visibleColumns.slice(0, 4)" :key="column.key" class="flex min-w-0 items-center justify-between gap-3" :class="index === 0 ? 'font-semibold' : 'text-xs'">
              <dt class="shrink-0 text-[var(--text-muted)]">{{ column.label }}</dt>
              <dd class="min-w-0 truncate text-right">
                <slot :name="`cell-${column.key}`" :row="row" :value="row[column.key]">
                  <AdminBadge v-if="column.status" :status="String(row[column.key])" />
                  <span v-else>{{ displayValue(column, row) }}</span>
                </slot>
              </dd>
            </div>
          </dl>
        </div>
        <div v-if="$slots.actions" class="mt-3 flex justify-end border-t border-[var(--border)] pt-3"><slot name="actions" :row="row" /></div>
      </article>
    </div>

    <AdminEmptyState v-if="!pageRows.length" :title="search ? t('common.noResults') : emptyTitle" :description="search ? t('common.noResultsDescription') : emptyDescription">
      <template #action><slot name="empty-action" /></template>
    </AdminEmptyState>
    <AdminPagination v-if="filteredRows.length" v-model:page="page" :pages="pages" />
  </section>
</template>
