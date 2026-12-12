<script setup lang="ts">
const props = defineProps<{ page: number; pages: number }>()
const emit = defineEmits<{ 'update:page': [page: number] }>()
const { t } = useI18n()
const go = (page: number) => emit('update:page', Math.max(1, Math.min(props.pages, page)))
</script>

<template>
  <nav class="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] px-4 py-3" :aria-label="t('common.pagination')">
    <span class="text-xs text-[var(--text-muted)]">{{ t('common.page', { page, pages }) }}</span>
    <div class="flex items-center gap-2">
      <button type="button" class="rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-50" :disabled="page <= 1" @click="go(page - 1)">{{ t('common.previous') }}</button>
      <button type="button" class="rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-50" :disabled="page >= pages" @click="go(page + 1)">{{ t('common.next') }}</button>
    </div>
  </nav>
</template>
