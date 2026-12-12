<script setup lang="ts">
import type { OrderStatus } from '~/composables/useAdminMock'

type OrderFilter = 'all' | OrderStatus

definePageMeta({ middleware: 'auth', layout: 'default' })

const { t, locale } = useI18n()
const { data } = useAdminMock()
const { formatMoney, formatDate } = useAdminFormat()
const view = useAdminViewState()
const selectedStatus = ref<OrderFilter>('all')
const selectedPayment = ref('all')
const startDate = ref('')
const endDate = ref('')

const statuses: OrderFilter[] = ['all', 'pending', 'paid', 'packed', 'shipped', 'delivered', 'cancelled', 'refunded']
const statusTabs = computed(() => statuses.map((status) => ({
  id: status,
  label: t(`orders.statusTabs.${status}`, { count: data.value.orders.filter((order) => status === 'all' || order.status === status).length }),
})))
const paymentOptions = computed(() => [
  { value: 'all', label: t('orders.allPayments') },
  { value: 'cod', label: t('payments.methods.cod') },
  { value: 'bank', label: t('payments.methods.bank') },
  { value: 'khqr', label: t('payments.methods.khqr') },
  { value: 'stripe', label: t('payments.methods.stripe') },
])
const filteredOrders = computed(() => data.value.orders.filter((order) => {
  const date = order.placedAt.slice(0, 10)
  return (selectedStatus.value === 'all' || order.status === selectedStatus.value)
    && (selectedPayment.value === 'all' || order.paymentMethod === selectedPayment.value)
    && (!startDate.value || date >= startDate.value)
    && (!endDate.value || date <= endDate.value)
}))
const rows = computed(() => filteredOrders.value.map((order) => {
  const customer = data.value.customers.find((item) => item.id === order.customerId)
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0)
  return {
    id: order.id,
    number: order.number,
    customer: customer?.name ?? t('common.unknownCustomer'),
    date: formatDate(order.placedAt),
    itemCount,
    total: formatMoney(order.items.reduce((sum, item) => sum + item.unitPriceUsdCents * item.quantity, 0) + order.shippingFeeUsdCents - order.discountUsdCents),
    payment: t(`payments.methods.${order.paymentMethod}`),
    status: order.status,
  }
}))
const columns = computed(() => [
  { key: 'number', label: t('orders.number'), sortable: true },
  { key: 'customer', label: t('common.customer'), sortable: true },
  { key: 'date', label: t('common.date'), sortable: true },
  { key: 'itemCount', label: t('common.items'), sortable: true },
  { key: 'total', label: t('common.total') },
  { key: 'payment', label: t('common.payment') },
  { key: 'status', label: t('common.status'), status: true },
])
const resetFilters = () => {
  selectedStatus.value = 'all'
  selectedPayment.value = 'all'
  startDate.value = ''
  endDate.value = ''
}
const localized = (name: { en: string; km: string }) => locale.value === 'km' ? name.km : name.en

useHead(() => ({ title: `${t('navigation.orders')} | ${t('app.name')}` }))
</script>

<template>
  <div>
    <AdminPageHeader :title="t('orders.title')" :description="t('orders.description')" />
    <AdminPageState :state="view.status" @retry="view.retry">
      <div class="grid gap-5">
        <AdminTabs v-model="selectedStatus" :tabs="statusTabs" :label="t('orders.statusFilters')" />
        <section class="grid gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm sm:grid-cols-2 xl:grid-cols-4" :aria-label="t('common.filters')">
          <AdminFormField id="order-payment-filter" :label="t('common.payment')">
            <AdminSelect id="order-payment-filter" v-model="selectedPayment" :options="paymentOptions" />
          </AdminFormField>
          <AdminDatePicker v-model="startDate" id="orders-start-date" :label="t('common.startDate')" />
          <AdminDatePicker v-model="endDate" id="orders-end-date" :label="t('common.endDate')" />
          <div class="flex items-end">
            <button type="button" class="h-10 rounded-lg px-3 text-sm font-semibold text-[var(--text-muted)] hover:bg-[var(--cream)] hover:text-[var(--text)]" @click="resetFilters">
              {{ t('common.clearFilters') }}
            </button>
          </div>
        </section>
        <AdminDataTable
          :rows="rows"
          :columns="columns"
          :empty-title="t('orders.emptyTitle')"
          :empty-description="t('orders.emptyDescription')"
        >
          <template #empty-action>
            <NuxtLink to="/" class="inline-flex h-10 items-center rounded-lg border border-[var(--border)] px-4 text-sm font-semibold hover:bg-[var(--cream)]">
              {{ t('orders.dashboardLink') }}
            </NuxtLink>
          </template>
          <template #actions="{ row }">
            <NuxtLink :to="`/orders/${row.id}`" class="inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs font-semibold text-[var(--primary)] hover:bg-[var(--cream)]" :aria-label="t('common.viewDetails')">
              {{ t('common.viewDetails') }}<Icon name="heroicons:chevron-right" class="h-3.5 w-3.5" aria-hidden="true" />
            </NuxtLink>
          </template>
        </AdminDataTable>
      </div>
    </AdminPageState>
  </div>
</template>
