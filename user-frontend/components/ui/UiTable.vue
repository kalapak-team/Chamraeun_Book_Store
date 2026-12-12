<script setup lang="ts">
export type TableCell = string | number | null
export interface TableColumn {
  key: string
  label: string
  sortable?: boolean
}
export type TableRow = Record<string, TableCell>

withDefaults(defineProps<{
  label: string
  columns: TableColumn[]
  rows: TableRow[]
  rowKey: string
  sortBy?: string
  sortDirection?: 'ascending' | 'descending'
}>(), {
  sortBy: '',
  sortDirection: 'ascending',
})
const emit = defineEmits<{ sort: [key: string] }>()
</script>

<template>
  <div class="overflow-x-auto rounded-xl border border-[var(--border)]">
    <table class="w-full border-collapse text-left text-sm" :aria-label="label">
      <thead class="bg-[var(--cream)] text-[var(--text)]">
        <tr>
          <th
            v-for="column in columns"
            :key="column.key"
            scope="col"
            class="px-4 py-3 font-semibold"
            :aria-sort="sortBy === column.key ? sortDirection : 'none'"
          >
            <button v-if="column.sortable" type="button" class="min-h-8" @click="emit('sort', column.key)">
              {{ column.label }}
              <span v-if="sortBy === column.key" aria-hidden="true">{{ sortDirection === 'ascending' ? '↑' : '↓' }}</span>
            </button>
            <span v-else>{{ column.label }}</span>
          </th>
        </tr>
      </thead>
      <tbody class="divide-y divide-[var(--border)] bg-[var(--surface)]">
        <tr v-for="row in rows" :key="String(row[rowKey])" class="text-[var(--text)]">
          <td v-for="column in columns" :key="column.key" class="px-4 py-3">
            {{ row[column.key] ?? '' }}
          </td>
        </tr>
        <tr v-if="!rows.length">
          <td :colspan="columns.length" class="px-4 py-8 text-center text-[var(--text-muted)]">
            <slot name="empty" />
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
