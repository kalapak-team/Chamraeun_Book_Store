<script setup lang="ts">
definePageMeta({ layout: 'default' })

const { t } = useI18n()
const admin = useAdminMock()
const { formatDate } = useAdminFormat()
const view = useAdminViewState()
const selectedId = ref('')
const selectedEvent = computed(() => admin.data.value.audit.find((event) => event.id === selectedId.value))
const rows = computed(() => admin.data.value.audit.map((event) => ({
  id: event.id,
  actor: event.actor,
  action: event.action,
  entity: `${event.entity} · ${event.entityId}`,
  time: formatDate(event.at),
})))
const columns = computed(() => [
  { key: 'actor', label: t('audit.actor'), sortable: true },
  { key: 'action', label: t('audit.action'), sortable: true },
  { key: 'entity', label: t('audit.entity'), sortable: true },
  { key: 'time', label: t('common.date'), sortable: true },
])

useHead(() => ({ title: `${t('navigation.audit')} | ${t('app.name')}` }))
</script>

<template>
  <div>
    <AdminPageHeader :title="t('navigation.audit')" :description="t('audit.description')" />
    <AdminPageState :state="view.status" @retry="view.retry">
      <AdminDataTable :rows="rows" :columns="columns" :selectable="false" :empty-title="t('audit.emptyTitle')" :empty-description="t('audit.emptyDescription')">
        <template #actions="{ row }"><button type="button" class="rounded-md px-2 py-1 text-xs font-semibold text-[var(--primary)] hover:bg-[var(--cream)]" @click="selectedId = row.id">{{ t('common.viewDetails') }}</button></template>
      </AdminDataTable>
    </AdminPageState>
    <AdminDrawer :model-value="Boolean(selectedEvent)" :title="t('audit.drawerTitle')" @update:model-value="(open) => { if (!open) selectedId = '' }">
      <dl v-if="selectedEvent" class="grid gap-4 text-sm">
        <div><dt class="text-xs font-semibold text-[var(--text-muted)]">{{ t('audit.actor') }}</dt><dd class="mt-1">{{ selectedEvent.actor }}</dd></div>
        <div><dt class="text-xs font-semibold text-[var(--text-muted)]">{{ t('audit.action') }}</dt><dd class="mt-1 break-all">{{ selectedEvent.action }}</dd></div>
        <div><dt class="text-xs font-semibold text-[var(--text-muted)]">{{ t('audit.entity') }}</dt><dd class="mt-1">{{ selectedEvent.entity }} · {{ selectedEvent.entityId }}</dd></div>
        <div><dt class="text-xs font-semibold text-[var(--text-muted)]">{{ t('common.date') }}</dt><dd class="mt-1">{{ formatDate(selectedEvent.at) }}</dd></div>
        <div><dt class="text-xs font-semibold text-[var(--text-muted)]">{{ t('audit.details') }}</dt><dd class="mt-1 whitespace-pre-wrap leading-6">{{ selectedEvent.details }}</dd></div>
      </dl>
    </AdminDrawer>
  </div>
</template>
