<script setup lang="ts">
import type { AccountOrderStatus } from '~/composables/useAccountMock'

definePageMeta({ middleware: 'account-auth', layout: 'account' })

const { t, locale } = useI18n()
const account = useAccountMock()
const money = useMoney()
const search = ref('')
const status = ref<'all' | AccountOrderStatus>('all')
const page = ref(1)
const pageSize = 5
const statusFilters: ('all' | AccountOrderStatus)[] = [
  'all', 'pending', 'paid', 'packed', 'shipped', 'delivered', 'cancelled', 'refunded',
]
const filteredOrders = computed(() => account.value.orders.filter((order) => {
  const matchesStatus = status.value === 'all' || order.status === status.value
  const matchesSearch = order.number.toLowerCase().includes(search.value.trim().toLowerCase())
  return matchesStatus && matchesSearch
}))
const totalPages = computed(() => Math.max(1, Math.ceil(filteredOrders.value.length / pageSize)))
const visibleOrders = computed(() => filteredOrders.value.slice((page.value - 1) * pageSize, page.value * pageSize))
const formatDate = (value: string) => new Intl.DateTimeFormat(locale.value === 'km' ? 'km-KH' : 'en-US', {
  year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC',
}).format(new Date(`${value}T00:00:00Z`))
const itemCount = (order: (typeof account.value.orders)[number]) =>
  order.items.reduce((total, item) => total + item.quantity, 0)
const statusClass = (value: AccountOrderStatus) => ({
  pending: 'bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-100',
  paid: 'bg-blue-100 text-blue-900 dark:bg-blue-900/40 dark:text-blue-100',
  packed: 'bg-purple-100 text-purple-900 dark:bg-purple-900/40 dark:text-purple-100',
  shipped: 'bg-teal-100 text-teal-900 dark:bg-teal-900/40 dark:text-teal-100',
  delivered: 'bg-green-100 text-green-900 dark:bg-green-900/40 dark:text-green-100',
  cancelled: 'bg-red-100 text-red-900 dark:bg-red-900/40 dark:text-red-100',
  refunded: 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-100',
}[value])
watch([search, status], () => { page.value = 1 })
useHead({ title: `${t('account.orders')} | ${t('app.name')}` })
</script>

<template>
  <div class="grid min-w-0 gap-6">
    <header>
      <h1 class="font-serif text-3xl font-semibold">{{ t('account.orders') }}</h1>
      <p class="mt-2 text-sm text-[var(--text-muted)]">{{ t('account.orderListIntro') }}</p>
    </header>

    <section class="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
      <label for="account-order-search" class="sr-only">{{ t('account.searchOrdersLabel') }}</label>
      <div class="relative max-w-lg">
        <Icon name="heroicons:magnifying-glass" class="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--text-muted)]" aria-hidden="true" />
        <input
          id="account-order-search"
          v-model="search"
          type="search"
          :placeholder="t('account.searchOrders')"
          class="h-12 w-full rounded-xl border border-[var(--border)] bg-[var(--page-bg)] pl-12 pr-4 text-sm outline-none transition-colors duration-150 focus:border-[var(--gold)]"
        />
      </div>
      <div class="mt-4 flex gap-2 overflow-x-auto pb-2" :aria-label="t('account.filterOrders')">
        <button
          v-for="filter in statusFilters"
          :key="filter"
          type="button"
          class="shrink-0 rounded-full border px-4 py-2 text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
          :class="status === filter ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]' : 'border-[var(--border)] hover:bg-[var(--cream)]'"
          :aria-pressed="status === filter"
          @click="status = filter"
        >
          {{ filter === 'all' ? t('account.filterAll') : t(`account.status.${filter}`) }}
        </button>
      </div>

      <div v-if="visibleOrders.length" class="mt-4">
        <div class="grid gap-3 md:hidden">
          <article v-for="order in visibleOrders" :key="order.id" class="rounded-xl border border-[var(--border)] p-4">
            <div class="flex flex-wrap items-start justify-between gap-2">
              <div><p class="font-semibold">{{ order.number }}</p><p class="mt-1 text-xs text-[var(--text-muted)]">{{ formatDate(order.placedAt) }}</p></div>
              <span class="rounded-full px-2.5 py-1 text-xs font-semibold" :class="statusClass(order.status)">{{ t(`account.status.${order.status}`) }}</span>
            </div>
            <div class="mt-3 flex items-center justify-between gap-3 text-sm">
              <span class="text-[var(--text-muted)]">{{ t('account.orderItems', { count: itemCount(order) }) }}</span>
              <span class="font-semibold">{{ money.format(order.totalUsd) }}</span>
            </div>
            <NuxtLink :to="`/account/orders/${order.id}`" class="mt-3 inline-flex text-sm font-semibold text-[var(--primary)] hover:underline">{{ t('account.viewDetails') }}</NuxtLink>
          </article>
        </div>
        <div class="hidden overflow-x-auto md:block">
          <table class="w-full min-w-[650px] text-left text-sm">
            <thead class="text-xs text-[var(--text-muted)]">
              <tr class="border-b border-[var(--border)]">
                <th scope="col" class="py-3 pr-4 font-medium">{{ t('account.orderNumber') }}</th>
                <th scope="col" class="py-3 pr-4 font-medium">{{ t('account.date') }}</th>
                <th scope="col" class="py-3 pr-4 font-medium">{{ t('account.items') }}</th>
                <th scope="col" class="py-3 pr-4 font-medium">{{ t('account.orderTotal') }}</th>
                <th scope="col" class="py-3 pr-4 font-medium">{{ t('account.statusLabel') }}</th>
                <th scope="col" class="py-3 font-medium"><span class="sr-only">{{ t('account.viewDetails') }}</span></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="order in visibleOrders" :key="order.id" class="border-b border-[var(--border)] last:border-0">
                <td class="py-4 pr-4 font-medium">{{ order.number }}</td>
                <td class="whitespace-nowrap py-4 pr-4">{{ formatDate(order.placedAt) }}</td>
                <td class="py-4 pr-4">{{ t('account.orderItems', { count: itemCount(order) }) }}</td>
                <td class="whitespace-nowrap py-4 pr-4">{{ money.format(order.totalUsd) }}</td>
                <td class="py-4 pr-4"><span class="inline-flex rounded-full px-2.5 py-1 text-xs font-semibold" :class="statusClass(order.status)">{{ t(`account.status.${order.status}`) }}</span></td>
                <td class="py-4 text-right"><NuxtLink :to="`/account/orders/${order.id}`" class="font-semibold text-[var(--primary)] hover:underline">{{ t('account.view') }}</NuxtLink></td>
              </tr>
            </tbody>
          </table>
        </div>
        <nav class="mt-5 flex flex-wrap items-center justify-between gap-3" :aria-label="t('account.pagination')">
          <p class="text-sm text-[var(--text-muted)]">{{ t('account.pageOf', { page, total: totalPages }) }}</p>
          <div class="flex gap-2">
            <button type="button" class="rounded-full border border-[var(--border)] px-4 py-2 text-sm disabled:opacity-50" :disabled="page <= 1" :aria-label="t('account.previous')" @click="page -= 1">{{ t('account.previous') }}</button>
            <button type="button" class="rounded-full border border-[var(--border)] px-4 py-2 text-sm disabled:opacity-50" :disabled="page >= totalPages" :aria-label="t('account.next')" @click="page += 1">{{ t('account.next') }}</button>
          </div>
        </nav>
      </div>
      <div v-else class="grid justify-items-center gap-3 py-12 text-center">
        <Icon name="heroicons:shopping-bag" class="h-10 w-10 text-[var(--text-muted)]" aria-hidden="true" />
        <p class="font-semibold">{{ t('account.noOrders') }}</p>
        <p class="max-w-sm text-sm text-[var(--text-muted)]">{{ t('account.noOrdersText') }}</p>
        <NuxtLink to="/books" class="rounded-full bg-[var(--primary)] px-5 py-2.5 text-sm font-semibold text-[var(--primary-foreground)]">{{ t('account.startShopping') }}</NuxtLink>
      </div>
    </section>
  </div>
</template>
