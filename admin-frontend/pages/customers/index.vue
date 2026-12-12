<script setup lang="ts">
definePageMeta({ layout: 'default' })

const { t } = useI18n()
const admin = useAdminMock()
const { formatMoney, formatDate } = useAdminFormat()
const { addToast } = useAdminToast()
const view = useAdminViewState()

const columns = computed(() => [
  { key: 'name', label: t('common.name'), sortable: true },
  { key: 'email', label: t('common.email'), sortable: true },
  { key: 'phone', label: t('common.phone'), sortable: true },
  { key: 'orders', label: t('customers.orderCount'), sortable: true },
  { key: 'spent', label: t('customers.totalSpent'), sortable: true, format: (value: string | number | boolean | null) => formatMoney(Number(value), 'USD') },
  { key: 'joined', label: t('common.date'), sortable: true },
  { key: 'status', label: t('common.status'), status: true },
])
const rows = computed(() => admin.data.value.customers.map((customer) => ({
  id: customer.id,
  name: customer.name,
  email: customer.email,
  phone: customer.phone,
  orders: customer.ordersCount,
  spent: customer.spentUsdCents,
  joined: formatDate(customer.joinedAt),
  status: customer.blocked ? 'blocked' : 'unblocked',
})))
const toggleBlocked = (id: string) => {
  const customer = admin.data.value.customers.find((item) => item.id === id)
  if (!customer) return
  customer.blocked = !customer.blocked
  addToast(t(customer.blocked ? 'customers.blockedSuccess' : 'customers.unblockedSuccess', { name: customer.name }), 'success')
}

useHead(() => ({ title: `${t('navigation.customers')} | ${t('app.name')}` }))
</script>

<template>
  <div>
    <AdminPageHeader :title="t('navigation.customers')" :description="t('customers.description')" />
    <AdminPageState :state="view.status" @retry="view.retry">
      <AdminDataTable :rows="rows" :columns="columns" :selectable="false" :empty-title="t('customers.emptyTitle')" :empty-description="t('customers.emptyDescription')">
        <template #actions="{ row }">
          <div class="flex justify-end gap-1">
            <NuxtLink :to="`/customers/${row.id}`" class="rounded-md px-2 py-1 text-xs font-semibold text-[var(--primary)] hover:bg-[var(--cream)]">{{ t('common.viewDetails') }}</NuxtLink>
            <button type="button" class="rounded-md px-2 py-1 text-xs font-semibold hover:bg-[var(--cream)]" @click="toggleBlocked(row.id)">
              {{ row.status === 'blocked' ? t('customers.unblock') : t('customers.block') }}
            </button>
          </div>
        </template>
      </AdminDataTable>
    </AdminPageState>
  </div>
</template>
