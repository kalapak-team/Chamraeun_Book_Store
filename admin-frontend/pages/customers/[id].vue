<script setup lang="ts">
definePageMeta({ layout: 'default' })

const route = useRoute()
const { t } = useI18n()
const admin = useAdminMock()
const { formatMoney, formatDate } = useAdminFormat()
const { addToast } = useAdminToast()
const view = useAdminViewState()
const customerId = computed(() => typeof route.params.id === 'string' ? route.params.id : '')
const customer = computed(() => admin.data.value.customers.find((item) => item.id === customerId.value))
const orders = computed(() => admin.data.value.orders.filter((order) => order.customerId === customerId.value))
const toggleBlocked = () => {
  if (!customer.value) return
  customer.value.blocked = !customer.value.blocked
  addToast(t(customer.value.blocked ? 'customers.blockedSuccess' : 'customers.unblockedSuccess', { name: customer.value.name }), 'success')
}

useHead(() => ({ title: `${customer.value?.name ?? t('customers.customerDetails')} | ${t('app.name')}` }))
</script>

<template>
  <div>
    <AdminPageHeader :title="customer?.name ?? t('customers.customerDetails')" :description="customer?.email ?? t('customers.detailDescription')">
      <template v-if="customer" #actions>
        <AdminBadge :status="customer.blocked ? 'blocked' : 'unblocked'" />
        <button type="button" class="h-10 rounded-lg border border-[var(--border)] px-4 text-sm font-semibold hover:bg-[var(--cream)]" @click="toggleBlocked">
          {{ customer.blocked ? t('customers.unblock') : t('customers.block') }}
        </button>
      </template>
    </AdminPageHeader>
    <AdminPageState :state="view.status" @retry="view.retry">
      <AdminEmptyState v-if="!customer" :title="t('customers.notFound')" :description="t('customers.notFoundDescription')">
        <template #action><NuxtLink to="/customers" class="h-10 rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-semibold">{{ t('customers.backToCustomers') }}</NuxtLink></template>
      </AdminEmptyState>
      <div v-else class="grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(280px,0.7fr)]">
        <section class="grid gap-5">
          <div class="grid gap-4 sm:grid-cols-3">
            <AdminStatCard :label="t('customers.lifetimeValue')" :value="formatMoney(customer.spentUsdCents, 'USD')" icon="heroicons:banknotes" />
            <AdminStatCard :label="t('customers.orderCount')" :value="customer.ordersCount" icon="heroicons:shopping-bag" />
            <AdminStatCard :label="t('customers.memberSince')" :value="formatDate(customer.joinedAt)" icon="heroicons:calendar-days" />
          </div>
          <section class="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
            <header class="border-b border-[var(--border)] px-5 py-4"><h2 class="font-serif text-lg font-semibold">{{ t('customers.orderHistory') }}</h2></header>
            <div v-if="orders.length" class="divide-y divide-[var(--border)]">
              <NuxtLink v-for="order in orders" :key="order.id" :to="`/orders/${order.id}`" class="flex flex-wrap items-center justify-between gap-3 p-4 hover:bg-[var(--cream)]/60">
                <span><span class="block font-semibold">{{ order.number }}</span><span class="mt-1 block text-xs text-[var(--text-muted)]">{{ formatDate(order.placedAt) }}</span></span>
                <span class="flex items-center gap-3"><AdminBadge :status="order.status" /><span class="font-semibold tabular-nums">{{ formatMoney(order.items.reduce((sum, item) => sum + item.unitPriceUsdCents * item.quantity, order.shippingFeeUsdCents - order.discountUsdCents)) }}</span></span>
              </NuxtLink>
            </div>
            <AdminEmptyState v-else :title="t('customers.noOrders')" :description="t('customers.noOrdersDescription')" />
          </section>
        </section>
        <aside class="grid content-start gap-5">
          <section class="grid gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
            <h2 class="font-serif text-lg font-semibold">{{ t('customers.contactDetails') }}</h2>
            <p class="break-all text-sm">{{ customer.email }}</p>
            <p class="text-sm">{{ customer.phone }}</p>
          </section>
          <section class="grid gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
            <h2 class="font-serif text-lg font-semibold">{{ t('customers.addresses') }}</h2>
            <article v-for="address in customer.addresses" :key="`${address.label}-${address.line}`" class="rounded-lg border border-[var(--border)] p-3">
              <p class="font-semibold">{{ address.label }}</p>
              <p class="mt-1 text-sm leading-6 text-[var(--text-muted)]">{{ address.line }}<br />{{ address.city }}<br />{{ address.phone }}</p>
            </article>
            <AdminEmptyState v-if="!customer.addresses.length" :title="t('customers.noAddresses')" :description="t('customers.noAddressesDescription')" />
          </section>
        </aside>
      </div>
    </AdminPageState>
  </div>
</template>
