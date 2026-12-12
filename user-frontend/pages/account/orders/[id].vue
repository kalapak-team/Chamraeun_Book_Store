<script setup lang="ts">
import type { AccountOrderStatus } from '~/composables/useAccountMock'

definePageMeta({ middleware: 'account-auth', layout: 'account' })

const { t, locale } = useI18n()
const route = useRoute()
const account = useAccountMock()
const money = useMoney()
const cart = useCartStore()
const showCancelConfirm = ref(false)
const notice = ref('')
const order = computed(() => account.value.orders.find((item) => item.id === route.params.id))
const timeline: AccountOrderStatus[] = ['pending', 'paid', 'packed', 'shipped', 'delivered']
const statusIndex = computed(() => order.value ? timeline.indexOf(order.value.status) : -1)
const formatDate = (value: string) => new Intl.DateTimeFormat(locale.value === 'km' ? 'km-KH' : 'en-US', {
  year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC',
}).format(new Date(`${value}T00:00:00Z`))
const addOrderAgain = () => {
  if (!order.value) return
  order.value.items.forEach((item) => cart.add(item.book, item.quantity))
  notice.value = t('account.reordered')
}
const cancelOrder = () => {
  if (!order.value || order.value.status !== 'pending') return
  order.value.status = 'cancelled'
  showCancelConfirm.value = false
  notice.value = t('account.orderCancelled')
}
const statusClass = (status: AccountOrderStatus) => ({
  pending: 'bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-100',
  paid: 'bg-blue-100 text-blue-900 dark:bg-blue-900/40 dark:text-blue-100',
  packed: 'bg-purple-100 text-purple-900 dark:bg-purple-900/40 dark:text-purple-100',
  shipped: 'bg-teal-100 text-teal-900 dark:bg-teal-900/40 dark:text-teal-100',
  delivered: 'bg-green-100 text-green-900 dark:bg-green-900/40 dark:text-green-100',
  cancelled: 'bg-red-100 text-red-900 dark:bg-red-900/40 dark:text-red-100',
  refunded: 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-100',
}[status])
const shippingAddress = computed(() => account.value.addresses.find((address) => address.isDefault) ?? account.value.addresses[0])
const locationName = (value: string) => {
  const locations: Record<string, string> = {
    'Daun Penh': 'districtDaunPenh',
    'Tuol Kouk': 'districtTuolKouk',
    'Chamkar Mon': 'districtChamkarMon',
    'Siem Reap': 'districtSiemReap',
    'Svay Dangkum': 'districtSvayDangkum',
    'Battambang': 'districtBattambang',
    'Sangkat': 'districtSangkat',
    'Ta Khmao': 'districtTaKhmao',
    'Kampong Cham': 'districtKampongCham',
    'Boeung Keng Kang': 'districtBoeungKengKang',
    'Phnom Penh': 'provincePhnomPenh',
    'Kandal': 'provinceKandal',
  }
  const key = locations[value]
  return key ? t(`account.${key}`) : value
}
useHead({ title: computed(() => order.value ? `${order.value.number} | ${t('account.orders')}` : t('account.orderNotFound')) })
</script>

<template>
  <div v-if="order" class="grid min-w-0 gap-6">
    <header class="flex flex-wrap items-start justify-between gap-3">
      <div>
        <NuxtLink to="/account/orders" class="text-sm font-semibold text-[var(--primary)] hover:underline">{{ t('account.backToOrders') }}</NuxtLink>
        <h1 class="mt-3 font-serif text-3xl font-semibold">{{ order.number }}</h1>
        <p class="mt-2 text-sm text-[var(--text-muted)]">{{ t('account.placed') }} · {{ formatDate(order.placedAt) }}</p>
      </div>
      <span class="rounded-full px-3 py-1 text-sm font-semibold" :class="statusClass(order.status)">{{ t(`account.status.${order.status}`) }}</span>
    </header>

    <p v-if="notice" role="status" class="rounded-xl border border-[var(--success)]/30 bg-[var(--success)]/10 p-4 text-sm">{{ notice }}</p>

    <section class="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
      <h2 class="font-serif text-xl font-semibold">{{ t('account.orderTimeline') }}</h2>
      <ol class="mt-6 grid gap-4 sm:grid-cols-5">
        <li v-for="(step, index) in timeline" :key="step" class="flex items-start gap-3 sm:flex-col sm:items-center sm:text-center">
          <span class="grid h-8 w-8 shrink-0 place-items-center rounded-full border" :class="index <= statusIndex ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]' : 'border-[var(--border)] text-[var(--text-muted)]'">
            <Icon v-if="index < statusIndex" name="heroicons:check" class="h-4 w-4" aria-hidden="true" /><span v-else>{{ index + 1 }}</span>
          </span>
          <span class="text-sm">{{ t(`account.status.${step}`) }}</span>
        </li>
      </ol>
    </section>

    <div class="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(260px,0.8fr)]">
      <section class="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
        <h2 class="font-serif text-xl font-semibold">{{ t('account.items') }}</h2>
        <ul class="mt-4 divide-y divide-[var(--border)]">
          <li v-for="item in order.items" :key="item.book.id" class="flex gap-4 py-4 first:pt-0 last:pb-0">
            <NuxtImg v-if="item.book.coverUrl" :src="item.book.coverUrl" :alt="t('account.bookCoverAlt', { title: locale === 'km' ? item.book.title_km : item.book.title_en })" width="64" height="88" class="h-[88px] w-16 shrink-0 rounded-lg object-cover" />
            <div class="min-w-0 flex-1">
              <NuxtLink :to="`/books/${item.book.slug}`" class="font-serif font-semibold hover:underline">{{ locale === 'km' ? item.book.title_km : item.book.title_en }}</NuxtLink>
              <p class="mt-1 text-sm text-[var(--text-muted)]">{{ t('account.quantity', { count: item.quantity }) }}</p>
              <p class="mt-2 text-sm font-semibold">{{ money.usd(item.book.price_usd * item.quantity) }} · {{ money.khr(item.book.price_usd * item.quantity) }}</p>
            </div>
          </li>
        </ul>
      </section>

      <div class="grid content-start gap-6">
        <section class="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
          <h2 class="font-serif text-lg font-semibold">{{ t('account.shippingAddress') }}</h2>
          <template v-if="shippingAddress">
            <p class="mt-4 font-medium">{{ shippingAddress.recipient }}</p>
            <p class="mt-1 text-sm text-[var(--text-muted)]">{{ shippingAddress.street }}</p>
            <p class="text-sm text-[var(--text-muted)]">{{ locationName(shippingAddress.district) }}, {{ locationName(shippingAddress.province) }}</p>
            <p class="mt-2 text-sm">{{ shippingAddress.phone }}</p>
          </template>
        </section>
        <section class="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
          <h2 class="font-serif text-lg font-semibold">{{ t('account.paymentMethod') }}</h2>
          <p class="mt-3 text-sm">{{ t(`account.payment.${order.paymentMethod}`) }}</p>
        </section>
        <section class="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
          <h2 class="font-serif text-lg font-semibold">{{ t('account.orderSummary') }}</h2>
          <dl class="mt-4 grid gap-3 text-sm">
            <div class="flex justify-between gap-3"><dt class="text-[var(--text-muted)]">{{ t('account.subtotal') }}</dt><dd class="text-right">{{ money.usd(order.subtotalUsd) }} · {{ money.khr(order.subtotalUsd) }}</dd></div>
            <div class="flex justify-between gap-3"><dt class="text-[var(--text-muted)]">{{ t('account.shipping') }}</dt><dd class="text-right">{{ money.usd(order.shippingUsd) }} · {{ money.khr(order.shippingUsd) }}</dd></div>
            <div class="flex justify-between gap-3 border-t border-[var(--border)] pt-3 font-semibold"><dt>{{ t('account.orderTotal') }}</dt><dd class="text-right">{{ money.usd(order.totalUsd) }} · {{ money.khr(order.totalUsd) }}</dd></div>
          </dl>
        </section>
      </div>
    </div>

    <div class="flex flex-wrap gap-3">
      <button type="button" disabled :title="t('account.invoiceUnavailable')" class="cursor-not-allowed rounded-full border border-[var(--border)] px-5 py-3 text-sm font-semibold opacity-50">{{ t('account.downloadInvoice') }}</button>
      <button type="button" class="rounded-full bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-[var(--primary-foreground)]" @click="addOrderAgain">{{ t('account.reorder') }}</button>
      <button v-if="order.status === 'pending'" type="button" class="rounded-full border border-[var(--danger)] px-5 py-3 text-sm font-semibold text-[var(--danger)]" @click="showCancelConfirm = true">{{ t('account.cancelOrder') }}</button>
    </div>

    <div v-if="showCancelConfirm" class="fixed inset-0 z-[var(--z-index-overlay)] grid place-items-center bg-black/50 p-4" @click.self="showCancelConfirm = false">
      <section role="dialog" aria-modal="true" :aria-labelledby="'cancel-order-title'" class="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-xl">
        <h2 id="cancel-order-title" class="font-serif text-xl font-semibold">{{ t('account.cancelOrderConfirm') }}</h2>
        <p class="mt-3 text-sm text-[var(--text-muted)]">{{ t('account.cancelOrderText') }}</p>
        <div class="mt-6 flex justify-end gap-3">
          <button type="button" class="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-semibold" @click="showCancelConfirm = false">{{ t('account.cancel') }}</button>
          <button type="button" class="rounded-full bg-[var(--danger)] px-4 py-2 text-sm font-semibold text-[var(--danger-foreground)]" @click="cancelOrder">{{ t('account.cancelOrder') }}</button>
        </div>
      </section>
    </div>
  </div>
  <div v-else class="grid justify-items-start gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6">
    <h1 class="font-serif text-2xl font-semibold">{{ t('account.orderNotFound') }}</h1>
    <NuxtLink to="/account/orders" class="text-sm font-semibold text-[var(--primary)] hover:underline">{{ t('account.backToOrders') }}</NuxtLink>
  </div>
</template>
