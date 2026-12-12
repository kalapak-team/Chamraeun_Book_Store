<script setup lang="ts">
export interface AdminCommandItem {
  id: string
  label: string
  type: string
  hint?: string
  icon?: string
}

const props = defineProps<{ modelValue: boolean; items: AdminCommandItem[] }>()
const emit = defineEmits<{ 'update:modelValue': [value: boolean]; select: [item: AdminCommandItem] }>()
const { t } = useI18n()
const query = ref('')
const filteredItems = computed(() => {
  const search = query.value.trim().toLocaleLowerCase()
  return search ? props.items.filter((item) => `${item.label} ${item.type}`.toLocaleLowerCase().includes(search)) : props.items.slice(0, 10)
})
const choose = (item: AdminCommandItem) => {
  emit('select', item)
  emit('update:modelValue', false)
  query.value = ''
}
watch(() => props.modelValue, (open) => {
  if (open) nextTick(() => document.getElementById('admin-command-search')?.focus())
})
</script>

<template>
  <Teleport to="body">
    <div v-if="modelValue" class="fixed inset-0 z-[var(--z-index-overlay)] bg-black/50 p-4 pt-[12vh]" @click.self="emit('update:modelValue', false)" @keydown.esc="emit('update:modelValue', false)">
      <section role="dialog" aria-modal="true" :aria-label="t('palette.title')" class="mx-auto w-full max-w-2xl overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-xl">
        <div class="flex items-center gap-3 border-b border-[var(--border)] px-4">
          <Icon name="heroicons:magnifying-glass" class="h-5 w-5 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
          <input id="admin-command-search" v-model="query" type="search" class="h-14 min-w-0 flex-1 bg-transparent text-sm outline-none" :placeholder="t('palette.placeholder')" :aria-label="t('palette.placeholder')" />
          <kbd class="rounded border border-[var(--border)] px-1.5 py-1 text-[10px] text-[var(--text-muted)]">ESC</kbd>
        </div>
        <ul v-if="filteredItems.length" class="max-h-[55vh] overflow-y-auto p-2">
          <li v-for="item in filteredItems" :key="item.id">
            <button type="button" class="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left hover:bg-[var(--cream)] focus-visible:outline-2 focus-visible:outline-[var(--gold)]" @click="choose(item)">
              <Icon :name="item.icon ?? 'heroicons:arrow-turn-down-right'" class="h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
              <span class="min-w-0 flex-1 truncate text-sm font-medium">{{ item.label }}</span>
              <span class="shrink-0 text-xs text-[var(--text-muted)]">{{ item.type }}</span>
              <span v-if="item.hint" class="shrink-0 text-xs text-[var(--text-muted)]">{{ item.hint }}</span>
            </button>
          </li>
        </ul>
        <AdminEmptyState v-else :title="t('palette.noResults')" :description="t('common.noResultsDescription')" />
        <footer class="flex items-center justify-between border-t border-[var(--border)] px-4 py-3 text-[10px] text-[var(--text-muted)]">
          <span>{{ t('palette.navigate') }}</span><span>{{ t('palette.select') }}</span>
        </footer>
      </section>
    </div>
  </Teleport>
</template>
