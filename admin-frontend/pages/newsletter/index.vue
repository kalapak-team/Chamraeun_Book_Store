<script setup lang="ts">
definePageMeta({ layout: 'default' })

const { t } = useI18n()
const admin = useAdminMock()
const { formatDate } = useAdminFormat()
const { addToast } = useAdminToast()
const view = useAdminViewState()
const columns = computed(() => [
  { key: 'email', label: t('common.email'), sortable: true },
  { key: 'joined', label: t('common.date'), sortable: true },
  { key: 'language', label: t('common.language'), sortable: true },
  { key: 'status', label: t('common.status'), status: true },
])
const rows = computed(() => admin.data.value.newsletter.map((subscriber) => ({
  id: subscriber.id,
  email: subscriber.email,
  joined: formatDate(subscriber.joinedAt),
  language: t(`languages.${subscriber.locale === 'km' ? 'khmer' : 'english'}`),
  status: subscriber.active ? 'active' : 'inactive',
})))
const exportCsv = () => {
  const escape = (value: string) => `"${value.replaceAll('"', '""')}"`
  const lines = [
    ['email', 'joined_at', 'locale', 'active'].map(escape).join(','),
    ...admin.data.value.newsletter.map((subscriber) => [subscriber.email, subscriber.joinedAt, subscriber.locale, String(subscriber.active)].map(escape).join(',')),
  ]
  const url = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'newsletter-subscribers.csv'
  link.click()
  URL.revokeObjectURL(url)
}
const toggle = (id: string) => {
  const subscriber = admin.data.value.newsletter.find((item) => item.id === id)
  if (subscriber) {
    subscriber.active = !subscriber.active
    addToast(t('newsletter.statusUpdated'), 'success')
  }
}

useHead(() => ({ title: `${t('navigation.newsletter')} | ${t('app.name')}` }))
</script>

<template>
  <div>
    <AdminPageHeader :title="t('navigation.newsletter')" :description="t('newsletter.description')">
      <template #actions>
        <button type="button" class="inline-flex h-10 items-center gap-2 rounded-lg border border-[var(--border)] px-4 text-sm font-semibold hover:bg-[var(--cream)]" @click="exportCsv">
          <Icon name="heroicons:arrow-down-tray" class="h-4 w-4" aria-hidden="true" />{{ t('common.export') }}
        </button>
      </template>
    </AdminPageHeader>
    <AdminPageState :state="view.status" @retry="view.retry">
      <AdminDataTable :rows="rows" :columns="columns" :selectable="false" :empty-title="t('newsletter.emptyTitle')" :empty-description="t('newsletter.emptyDescription')">
        <template #actions="{ row }">
          <button type="button" class="rounded-md px-2 py-1 text-xs font-semibold hover:bg-[var(--cream)]" @click="toggle(row.id)">
            {{ row.status === 'active' ? t('newsletter.unsubscribe') : t('newsletter.resubscribe') }}
          </button>
        </template>
      </AdminDataTable>
    </AdminPageState>
  </div>
</template>
