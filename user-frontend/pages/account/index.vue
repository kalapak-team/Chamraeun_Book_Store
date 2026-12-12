<script setup lang="ts">
import { mockBooks } from '~/lib/mock/books'
import type { AccountOrderStatus } from '~/composables/useAccountMock'

definePageMeta({ middleware: 'account-auth', layout: 'account' })

const { t, locale } = useI18n()
const account = useAccountMock()
const money = useMoney()
const config = useRuntimeConfig()
const activeStatuses: AccountOrderStatus[] = ['pending', 'paid', 'packed', 'shipped']
const orders = computed(() => account.value.orders)
const activeOrders = computed(() => orders.value.filter((order) => activeStatuses.includes(order.status)).length)
const currentOrder = computed(() => orders.value.find((order) => activeStatuses.includes(order.status)))
const wishlistBooks = computed(() => account.value.wishlistIds.flatMap((id) => mockBooks.filter((book) => book.id === id)).slice(0, 4))
const recommended = mockBooks.filter((book) => book.inStock).slice(5, 11)
const defaultAddress = computed(() => account.value.addresses.find((address) => address.isDefault))
const districts = [
  { value: 'Daun Penh', key: 'districtDaunPenh' },
  { value: 'Tuol Kouk', key: 'districtTuolKouk' },
  { value: 'Chamkar Mon', key: 'districtChamkarMon' },
  { value: 'Siem Reap', key: 'districtSiemReap' },
  { value: 'Svay Dangkum', key: 'districtSvayDangkum' },
  { value: 'Battambang', key: 'districtBattambang' },
  { value: 'Sangkat', key: 'districtSangkat' },
  { value: 'Ta Khmao', key: 'districtTaKhmao' },
  { value: 'Kampong Cham', key: 'districtKampongCham' },
  { value: 'Boeung Keng Kang', key: 'districtBoeungKengKang' },
]
const provinces = [
  { value: 'Phnom Penh', key: 'provincePhnomPenh' },
  { value: 'Siem Reap', key: 'provinceSiemReap' },
  { value: 'Battambang', key: 'provinceBattambang' },
  { value: 'Kandal', key: 'provinceKandal' },
  { value: 'Kampong Cham', key: 'provinceKampongCham' },
]
const locationName = (value: string) => {
  const option = [...districts, ...provinces].find((item) => item.value === value)
  return option ? t(`account.${option.key}`) : value
}
const statusSteps: AccountOrderStatus[] = ['pending', 'paid', 'packed', 'shipped', 'delivered']
type SectionKey = 'stats' | 'current' | 'orders' | 'wishlist' | 'recommended' | 'address' | 'help'
const states = reactive<Record<SectionKey, 'ready' | 'loading' | 'error'>>({
  stats: 'ready',
  current: 'ready',
  orders: 'ready',
  wishlist: 'ready',
  recommended: 'ready',
  address: 'ready',
  help: 'ready',
})
const retry = (key: SectionKey) => {
  states[key] = 'ready'
}
const formatDate = (value: string, month: 'long' | 'short' = 'short') =>
  new Intl.DateTimeFormat(locale.value === 'km' ? 'km-KH' : 'en-US', { year: 'numeric', month, day: 'numeric', timeZone: 'UTC' })
    .format(new Date(`${value}T00:00:00Z`))
const itemCount = (order: (typeof orders.value)[number]) =>
  order.items.reduce((total, item) => total + item.quantity, 0)
const statusClass = (status: AccountOrderStatus) => ({
  pending: 'bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-100',
  paid: 'bg-blue-100 text-blue-900 dark:bg-blue-900/40 dark:text-blue-100',
  packed: 'bg-purple-100 text-purple-900 dark:bg-purple-900/40 dark:text-purple-100',
  shipped: 'bg-teal-100 text-teal-900 dark:bg-teal-900/40 dark:text-teal-100',
  delivered: 'bg-green-100 text-green-900 dark:bg-green-900/40 dark:text-green-100',
  cancelled: 'bg-red-100 text-red-900 dark:bg-red-900/40 dark:text-red-100',
  refunded: 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-100',
}[status])
const stepIndex = (status: AccountOrderStatus) => statusSteps.indexOf(status)
const stats = computed(() => [
  { label: t('account.totalOrders'), value: orders.value.length, icon: 'heroicons:shopping-bag' },
  { label: t('account.activeOrders'), value: activeOrders.value, icon: 'heroicons:truck' },
  { label: t('account.wishlistItems'), value: account.value.wishlistIds.length, icon: 'heroicons:heart' },
  { label: t('account.reviewsWritten'), value: account.value.reviews.length, icon: 'heroicons:star' },
])
const hasHelpContact = Boolean(config.public.telegramUrl || config.public.contactPhone)
useHead({ title: `${t('account.dashboard')} | ${t('app.name')}` })
</script>

<template>
  <div class="grid min-w-0 gap-6">
    <header class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 class="font-serif text-3xl font-semibold sm:text-4xl">{{ t('account.hello', { name: account.profile.name }) }}</h1>
        <p class="mt-2 text-sm text-[var(--text-muted)]">{{ t('account.memberSince', { date: formatDate(account.profile.memberSince, 'long') }) }}</p>
      </div>
      <NuxtLink to="/books" class="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-[var(--primary-foreground)] transition duration-150 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]">
        <Icon name="heroicons:book-open" class="h-5 w-5" aria-hidden="true" />
        {{ t('account.browseBooks') }}
      </NuxtLink>
    </header>

    <AccountSection :title="t('account.dashboard')" :state="states.stats" @retry="retry('stats')">
      <section v-if="stats.length" class="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4" :aria-label="t('account.dashboard')">
        <article v-for="stat in stats" :key="stat.label" class="min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
          <span class="grid h-10 w-10 place-items-center rounded-xl bg-[var(--cream)] text-[var(--primary)]">
            <Icon :name="stat.icon" class="h-5 w-5" aria-hidden="true" />
          </span>
          <p class="mt-4 text-2xl font-bold tabular-nums sm:text-3xl">{{ stat.value }}</p>
          <p class="mt-1 text-xs leading-5 text-[var(--text-muted)] sm:text-sm">{{ stat.label }}</p>
        </article>
      </section>
      <div v-else class="grid justify-items-center gap-3 py-8 text-center">
        <p class="text-sm text-[var(--text-muted)]">{{ t('account.statsUnavailable') }}</p>
        <NuxtLink to="/books" class="text-sm font-semibold text-[var(--primary)]">{{ t('account.startShopping') }}</NuxtLink>
      </div>
    </AccountSection>

    <div class="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1.65fr)_minmax(270px,0.8fr)]">
      <div class="grid min-w-0 grid-cols-1 content-start gap-6">
        <AccountSection :title="t('account.currentOrder')" :state="states.current" @retry="retry('current')">
          <template v-if="currentOrder">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 class="font-serif text-xl font-semibold">{{ t('account.currentOrder') }}</h2>
                <p class="mt-1 text-sm text-[var(--text-muted)]">{{ currentOrder.number }} · {{ formatDate(currentOrder.placedAt) }}</p>
              </div>
              <span class="rounded-full px-3 py-1 text-xs font-semibold" :class="statusClass(currentOrder.status)">
                {{ t(`account.status.${currentOrder.status}`) }}
              </span>
            </div>
            <ol class="mt-6 grid grid-cols-5 gap-1" :aria-label="t('account.orderTimeline')">
              <li v-for="(step, index) in statusSteps" :key="step" class="min-w-0 text-center">
                <span class="mx-auto grid h-7 w-7 place-items-center rounded-full border text-xs font-bold" :class="index <= stepIndex(currentOrder.status) ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]' : 'border-[var(--border)] text-[var(--text-muted)]'">
                  <Icon v-if="index < stepIndex(currentOrder.status)" name="heroicons:check" class="h-4 w-4" aria-hidden="true" />
                  <span v-else>{{ index + 1 }}</span>
                </span>
                <span class="mt-2 block text-[10px] leading-4 text-[var(--text-muted)] sm:text-xs">{{ t(`account.status.${step}`) }}</span>
              </li>
            </ol>
            <div class="mt-5 flex gap-3 overflow-x-auto pb-2">
              <div v-for="line in currentOrder.items" :key="line.book.id" class="flex min-w-[190px] max-w-[240px] items-center gap-3 rounded-xl bg-[var(--page-bg)] p-2.5">
                <NuxtImg
                  v-if="line.book.coverUrl"
                  :src="line.book.coverUrl"
                  :alt="t('account.bookCoverAlt', { title: locale === 'km' ? line.book.title_km : line.book.title_en })"
                  width="52"
                  height="72"
                  class="h-[72px] w-[52px] rounded-lg object-cover"
                />
                <p class="line-clamp-2 text-sm font-medium">{{ locale === 'km' ? line.book.title_km : line.book.title_en }}</p>
              </div>
            </div>
            <div class="mt-4 flex flex-wrap items-end justify-between gap-4 border-t border-[var(--border)] pt-4">
              <div>
                <p class="text-xs text-[var(--text-muted)]">{{ t('account.orderTotal') }}</p>
                <p class="mt-1 font-semibold">{{ money.usd(currentOrder.totalUsd) }} · {{ money.khr(currentOrder.totalUsd) }}</p>
              </div>
              <div class="flex flex-wrap gap-2">
                <NuxtLink :to="`/account/orders/${currentOrder.id}`" class="rounded-full border border-[var(--border)] px-4 py-2.5 text-sm font-semibold transition-colors duration-150 hover:bg-[var(--cream)]">{{ t('account.trackOrder') }}</NuxtLink>
                <NuxtLink :to="`/account/orders/${currentOrder.id}`" class="rounded-full bg-[var(--primary)] px-4 py-2.5 text-sm font-semibold text-[var(--primary-foreground)]">{{ t('account.viewDetails') }}</NuxtLink>
              </div>
            </div>
          </template>
          <div v-else class="grid justify-items-center gap-3 py-5 text-center">
            <p class="font-medium">{{ t('account.noOrders') }}</p>
            <p class="text-sm text-[var(--text-muted)]">{{ t('account.noOrdersText') }}</p>
            <NuxtLink to="/books" class="text-sm font-semibold text-[var(--primary)] hover:underline">{{ t('account.startShopping') }}</NuxtLink>
          </div>
        </AccountSection>

        <AccountSection :title="t('account.recentOrders')" :state="states.orders" @retry="retry('orders')">
          <div class="flex items-center justify-between gap-3">
            <h2 class="font-serif text-xl font-semibold">{{ t('account.recentOrders') }}</h2>
            <NuxtLink to="/account/orders" class="shrink-0 text-sm font-semibold text-[var(--primary)] hover:underline">{{ t('account.viewAllOrders') }}</NuxtLink>
          </div>
          <div v-if="orders.length" class="mt-4">
            <div class="grid gap-3 md:hidden">
              <article v-for="order in orders.slice(0, 5)" :key="order.id" class="rounded-xl border border-[var(--border)] p-4">
                <div class="flex flex-wrap items-start justify-between gap-2">
                  <div><p class="font-semibold">{{ order.number }}</p><p class="mt-1 text-xs text-[var(--text-muted)]">{{ formatDate(order.placedAt) }} · {{ t('account.orderItems', { count: itemCount(order) }) }}</p></div>
                  <span class="rounded-full px-2.5 py-1 text-xs font-semibold" :class="statusClass(order.status)">{{ t(`account.status.${order.status}`) }}</span>
                </div>
                <div class="mt-3 flex items-center justify-between gap-3"><span class="text-sm font-semibold">{{ money.format(order.totalUsd) }}</span><NuxtLink :to="`/account/orders/${order.id}`" class="text-sm font-semibold text-[var(--primary)]">{{ t('account.view') }}</NuxtLink></div>
              </article>
            </div>
            <div class="hidden overflow-x-auto md:block">
              <table class="w-full min-w-[600px] text-left text-sm">
                <thead class="text-xs text-[var(--text-muted)]">
                  <tr class="border-b border-[var(--border)]">
                    <th scope="col" class="py-3 pr-3 font-medium">{{ t('account.orderNumber') }}</th>
                    <th scope="col" class="py-3 pr-3 font-medium">{{ t('account.date') }}</th>
                    <th scope="col" class="py-3 pr-3 font-medium">{{ t('account.items') }}</th>
                    <th scope="col" class="py-3 pr-3 font-medium">{{ t('account.orderTotal') }}</th>
                    <th scope="col" class="py-3 pr-3 font-medium">{{ t('account.statusLabel') }}</th>
                    <th scope="col" class="py-3 font-medium"><span class="sr-only">{{ t('account.view') }}</span></th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="order in orders.slice(0, 5)" :key="order.id" class="border-b border-[var(--border)] last:border-0">
                    <td class="py-3 pr-3 font-medium">{{ order.number }}</td>
                    <td class="whitespace-nowrap py-3 pr-3">{{ formatDate(order.placedAt) }}</td>
                    <td class="py-3 pr-3">{{ t('account.orderItems', { count: itemCount(order) }) }}</td>
                    <td class="whitespace-nowrap py-3 pr-3">{{ money.format(order.totalUsd) }}</td>
                    <td class="py-3 pr-3"><span class="inline-flex rounded-full px-2.5 py-1 text-xs font-semibold" :class="statusClass(order.status)">{{ t(`account.status.${order.status}`) }}</span></td>
                    <td class="py-3 text-right"><NuxtLink :to="`/account/orders/${order.id}`" class="font-semibold text-[var(--primary)]">{{ t('account.view') }}</NuxtLink></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div v-else class="grid justify-items-center gap-3 py-8 text-center">
            <p class="text-sm text-[var(--text-muted)]">{{ t('account.noOrdersText') }}</p>
            <NuxtLink to="/books" class="text-sm font-semibold text-[var(--primary)]">{{ t('account.startShopping') }}</NuxtLink>
          </div>
        </AccountSection>

        <AccountSection :title="t('account.yourWishlist')" :state="states.wishlist" @retry="retry('wishlist')">
          <div class="flex items-center justify-between gap-3">
            <h2 class="font-serif text-xl font-semibold">{{ t('account.yourWishlist') }}</h2>
            <NuxtLink to="/account/wishlist" class="shrink-0 text-sm font-semibold text-[var(--primary)] hover:underline">{{ t('account.viewWishlist') }}</NuxtLink>
          </div>
          <div v-if="wishlistBooks.length" class="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <AccountBookCard v-for="book in wishlistBooks" :key="book.id" :book="book" />
          </div>
          <div v-else class="grid justify-items-center gap-3 py-8 text-center">
            <p class="font-medium">{{ t('account.noWishlist') }}</p><p class="text-sm text-[var(--text-muted)]">{{ t('account.noWishlistText') }}</p>
            <NuxtLink to="/books" class="text-sm font-semibold text-[var(--primary)]">{{ t('account.startShopping') }}</NuxtLink>
          </div>
        </AccountSection>

        <AccountSection :title="t('account.recommended')" :state="states.recommended" @retry="retry('recommended')">
          <h2 class="font-serif text-xl font-semibold">{{ t('account.recommended') }}</h2>
          <div v-if="recommended.length" class="mt-5 flex snap-x gap-4 overflow-x-auto pb-3">
            <div v-for="book in recommended" :key="book.id" class="w-[165px] shrink-0 snap-start sm:w-[185px]"><AccountBookCard :book="book" /></div>
          </div>
          <div v-else class="grid justify-items-center gap-3 py-8 text-center">
            <p class="text-sm text-[var(--text-muted)]">{{ t('account.noRecommendations') }}</p>
            <NuxtLink to="/books" class="text-sm font-semibold text-[var(--primary)]">{{ t('account.startShopping') }}</NuxtLink>
          </div>
        </AccountSection>
      </div>

      <div class="grid min-w-0 content-start gap-6">
        <AccountSection :title="t('account.defaultAddress')" :state="states.address" @retry="retry('address')">
          <div class="flex items-center justify-between gap-3"><h2 class="font-serif text-lg font-semibold">{{ t('account.defaultAddress') }}</h2><NuxtLink to="/account/addresses" class="shrink-0 text-sm font-semibold text-[var(--primary)] hover:underline">{{ t('account.edit') }}</NuxtLink></div>
          <div v-if="defaultAddress" class="mt-4 flex items-start gap-3">
            <span class="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--cream)] text-[var(--primary)]"><Icon name="heroicons:map-pin" class="h-5 w-5" aria-hidden="true" /></span>
            <div class="min-w-0 text-sm"><p class="font-semibold">{{ defaultAddress.recipient }}</p><p class="mt-1 text-[var(--text-muted)]">{{ defaultAddress.street }}</p><p class="text-[var(--text-muted)]">{{ locationName(defaultAddress.district) }}, {{ locationName(defaultAddress.province) }}</p><p class="mt-1">{{ defaultAddress.phone }}</p></div>
          </div>
          <div v-else class="mt-4 grid justify-items-start gap-3 text-sm text-[var(--text-muted)]"><p>{{ t('account.noAddressText') }}</p><NuxtLink to="/account/addresses" class="font-semibold text-[var(--primary)]">{{ t('account.addAddress') }}</NuxtLink></div>
        </AccountSection>
        <AccountSection :title="t('account.contactHelp')" :state="states.help" @retry="retry('help')">
          <template v-if="hasHelpContact">
            <span class="grid h-10 w-10 place-items-center rounded-xl bg-[var(--cream)] text-[var(--primary)]"><Icon name="heroicons:chat-bubble-left-right" class="h-5 w-5" aria-hidden="true" /></span>
            <h2 class="mt-4 font-serif text-lg font-semibold">{{ t('account.contactHelp') }}</h2><p class="mt-2 text-sm leading-6 text-[var(--text-muted)]">{{ t('account.contactHelpText') }}</p>
            <div class="mt-4 grid gap-2">
              <a :href="String(config.public.telegramUrl)" target="_blank" rel="noreferrer" class="inline-flex items-center gap-2 text-sm font-semibold text-[var(--primary)] hover:underline"><Icon name="heroicons:paper-airplane" class="h-4 w-4" aria-hidden="true" />{{ t('account.telegram') }}</a>
              <a v-if="config.public.contactPhone" :href="`tel:${config.public.contactPhone}`" class="inline-flex items-center gap-2 text-sm font-semibold text-[var(--primary)] hover:underline"><Icon name="heroicons:phone" class="h-4 w-4" aria-hidden="true" />{{ t('account.callUs') }}: {{ config.public.contactPhone }}</a>
            </div>
          </template>
          <div v-else class="grid justify-items-start gap-3 text-sm text-[var(--text-muted)]">
            <p>{{ t('account.contactUnavailable') }}</p><NuxtLink to="/contact" class="font-semibold text-[var(--primary)]">{{ t('pages.contact') }}</NuxtLink>
          </div>
        </AccountSection>
      </div>
    </div>
  </div>
</template>
