<script setup lang="ts">
import type { AdminBook, OrderStatus } from '~/composables/useAdminMock'
import { getOrderTotalUsdCents } from '~/composables/useAdminMock'

type DashboardRange = 'today' | 'sevenDays' | 'thirtyDays' | 'thisMonth' | 'custom'
type DashboardMode = 'revenue' | 'orders'

definePageMeta({ middleware: 'auth', layout: 'default' })

const { t, locale } = useI18n()
const admin = useAdminMock()
const format = useAdminFormat()
const view = useAdminViewState()
const { addToast } = useAdminToast()
const range = ref<DashboardRange>('sevenDays')
const chartMode = ref<DashboardMode>('revenue')
const customStart = ref(new Date().toISOString().slice(0, 10))
const customEnd = ref(new Date().toISOString().slice(0, 10))
const restockDialogOpen = ref(false)
const restockBookId = ref('')
const restockAmount = ref('20')
const { formatMoney, formatDate, relativeTime } = format

const rangeOptions = computed(() => [
  { value: 'today', label: t('dashboard.today') },
  { value: 'sevenDays', label: t('dashboard.sevenDays') },
  { value: 'thirtyDays', label: t('dashboard.thirtyDays') },
  { value: 'thisMonth', label: t('dashboard.thisMonth') },
  { value: 'custom', label: t('dashboard.custom') },
])
const chartTabs = computed(() => [
  { id: 'revenue', label: t('dashboard.revenueMode') },
  { id: 'orders', label: t('dashboard.ordersMode') },
])
const rangeBounds = computed(() => {
  const end = new Date()
  const start = new Date(end)
  if (range.value === 'today') start.setHours(0, 0, 0, 0)
  else if (range.value === 'sevenDays') start.setDate(start.getDate() - 6)
  else if (range.value === 'thirtyDays') start.setDate(start.getDate() - 29)
  else if (range.value === 'thisMonth') start.setDate(1)
  else {
    const customFrom = new Date(`${customStart.value}T00:00:00`)
    const customTo = new Date(`${customEnd.value}T23:59:59`)
    return { start: customFrom, end: customTo }
  }
  return { start, end }
})
const rangeOrders = computed(() => admin.data.value.orders.filter((order) => {
  const date = new Date(order.placedAt)
  return date >= rangeBounds.value.start && date <= rangeBounds.value.end
}))
const activeOrders = computed(() => rangeOrders.value.filter((order) => !['cancelled', 'refunded'].includes(order.status)))
const revenueCents = computed(() => activeOrders.value.reduce((sum, order) => sum + getOrderTotalUsdCents(order), 0))
const orderItems = computed(() => activeOrders.value.reduce((sum, order) => sum + order.items.reduce((quantity, item) => quantity + item.quantity, 0), 0))
const newCustomers = computed(() => admin.data.value.customers.filter((customer) => {
  const joined = new Date(`${customer.joinedAt}T00:00:00`)
  return joined >= rangeBounds.value.start && joined <= rangeBounds.value.end
}).length)
const averageOrderCents = computed(() => activeOrders.value.length ? Math.round(revenueCents.value / activeOrders.value.length) : 0)
const selectedBook = computed(() => admin.data.value.books.find((book) => book.id === restockBookId.value))

const orderStatuses: OrderStatus[] = ['pending', 'paid', 'packed', 'shipped', 'delivered', 'cancelled', 'refunded']
const statusColors: Record<OrderStatus, string> = {
  pending: '#c68a2f',
  paid: '#4c78a8',
  packed: '#8e6ab8',
  shipped: '#329b97',
  delivered: '#4e9a62',
  cancelled: '#88847e',
  refunded: '#c65752',
}
const statusTotals = computed(() => orderStatuses.map((status) => ({
  status,
  count: rangeOrders.value.filter((order) => order.status === status).length,
  color: statusColors[status],
})))
const donutSegments = computed(() => {
  const radius = 46
  const circumference = 2 * Math.PI * radius
  const total = statusTotals.value.reduce((sum, item) => sum + item.count, 0)
  let offset = 0
  return statusTotals.value.map((item) => {
    const length = total ? (item.count / total) * circumference : 0
    const segment = { ...item, dash: `${length} ${circumference - length}`, offset: -offset }
    offset += length
    return segment
  })
})

const chartPoints = computed(() => {
  const start = rangeBounds.value.start.getTime()
  const duration = Math.max(rangeBounds.value.end.getTime() - start, 60_000)
  const count = 8
  return Array.from({ length: count }, (_, index) => {
    const bucketStart = start + (duration * index) / count
    const bucketEnd = start + (duration * (index + 1)) / count
    const orders = activeOrders.value.filter((order) => {
      const placed = new Date(order.placedAt).getTime()
      return placed >= bucketStart && placed < bucketEnd
    })
    const value = chartMode.value === 'revenue'
      ? orders.reduce((sum, order) => sum + getOrderTotalUsdCents(order), 0)
      : orders.length
    return {
      label: formatDate(new Date(bucketStart).toISOString(), { year: undefined, month: 'short', day: 'numeric' }),
      value,
    }
  })
})
const chartTitle = computed(() => chartMode.value === 'revenue' ? t('dashboard.revenueTrend') : t('dashboard.ordersTrend'))
const chartValue = (value: number) => chartMode.value === 'revenue'
  ? formatMoney(value, 'USD')
  : new Intl.NumberFormat(locale.value === 'km' ? 'km-KH' : 'en-US').format(value)

const stats = computed(() => [
  { label: t('dashboard.revenue'), value: formatMoney(revenueCents.value), icon: 'heroicons:banknotes', trend: '+12.4%', trendUp: true },
  { label: t('dashboard.orders'), value: rangeOrders.value.length, icon: 'heroicons:shopping-bag', trend: '+8.2%', trendUp: true },
  { label: t('dashboard.averageOrderValue'), value: formatMoney(averageOrderCents.value), icon: 'heroicons:chart-bar', trend: '+3.1%', trendUp: true },
  { label: t('dashboard.newCustomers'), value: newCustomers.value, icon: 'heroicons:user-plus', trend: '+5.6%', trendUp: true },
  { label: t('dashboard.conversionRate'), value: `${(3.2 + activeOrders.value.length * 0.3).toFixed(1)}%`, icon: 'heroicons:cursor-arrow-rays', trend: '-0.4%', trendUp: false },
  { label: t('dashboard.booksSold'), value: orderItems.value, icon: 'heroicons:book-open', trend: '+10.8%', trendUp: true },
])

const topBooks = computed(() => {
  const totals = new Map<string, { units: number; revenue: number }>()
  for (const order of activeOrders.value) {
    for (const item of order.items) {
      const current = totals.get(item.bookId) ?? { units: 0, revenue: 0 }
      current.units += item.quantity
      current.revenue += item.quantity * item.unitPriceUsdCents
      totals.set(item.bookId, current)
    }
  }
  return admin.data.value.books
    .map((book) => ({ book, ...(totals.get(book.id) ?? { units: 0, revenue: 0 }) }))
    .filter((item) => item.units > 0)
    .sort((a, b) => b.units - a.units)
    .slice(0, 5)
})
const categorySales = computed(() => {
  const values = admin.data.value.categories.map((category) => {
    const bookIds = admin.data.value.books.filter((book) => book.categoryIds.includes(category.id)).map((book) => book.id)
    const sales = activeOrders.value.reduce((sum, order) => sum + order.items
      .filter((item) => bookIds.includes(item.bookId))
      .reduce((itemTotal, item) => itemTotal + item.unitPriceUsdCents * item.quantity, 0), 0)
    return { category, sales }
  }).filter((item) => item.sales > 0).sort((a, b) => b.sales - a.sales)
  const maximum = Math.max(...values.map((item) => item.sales), 1)
  return values.map((item) => ({ ...item, percent: Math.round((item.sales / maximum) * 100) }))
})

const orderRows = computed(() => rangeOrders.value.slice(0, 8).map((order) => {
  const customer = admin.data.value.customers.find((item) => item.id === order.customerId)
  return {
    id: order.id,
    number: order.number,
    customer: customer?.name ?? t('common.unknownCustomer'),
    date: formatDate(order.placedAt),
    total: formatMoney(getOrderTotalUsdCents(order)),
    payment: t(`payments.methods.${order.paymentMethod}`),
    status: order.status,
  }
}))
const orderColumns = computed(() => [
  { key: 'number', label: t('orders.number'), sortable: true },
  { key: 'customer', label: t('common.customer'), sortable: true },
  { key: 'date', label: t('common.date'), sortable: true },
  { key: 'total', label: t('common.total') },
  { key: 'payment', label: t('common.payment') },
  { key: 'status', label: t('common.status'), status: true },
])

interface ActivityItem {
  id: string
  icon: string
  title: string
  description: string
  at: string
  tone: string
}
const activity = computed<ActivityItem[]>(() => {
  const newestOrder = admin.data.value.orders[0]
  const firstReview = admin.data.value.reviews[0]
  const firstAudit = admin.data.value.audit[0]
  const subscriber = admin.data.value.newsletter[0]
  const customerName = admin.data.value.customers.find((customer) => customer.id === newestOrder?.customerId)?.name ?? ''
  const bookTitle = (book: AdminBook | undefined) => book ? (locale.value === 'km' ? book.title.km : book.title.en) : ''
  const auditBook = admin.data.value.books.find((book) => book.id === firstAudit?.entityId)
  return [
    { id: 'new-order', icon: 'heroicons:shopping-bag', title: t('dashboard.activity.newOrder', { number: newestOrder?.number ?? '' }), description: t('dashboard.activity.customerPlacedOrder', { name: customerName }), at: newestOrder?.placedAt ?? '', tone: 'text-[var(--info)]' },
    { id: 'review', icon: 'heroicons:star', title: t('dashboard.activity.reviewSubmitted'), description: t('dashboard.activity.reviewForBook', { title: bookTitle(admin.data.value.books.find((book) => book.id === firstReview?.bookId)) }), at: firstReview?.createdAt ?? '', tone: 'text-[var(--gold)]' },
    { id: 'stock', icon: 'heroicons:archive-box-arrow-down', title: t('dashboard.activity.stockAdjusted'), description: t('dashboard.activity.stockForBook', { title: bookTitle(auditBook) }), at: firstAudit?.at ?? '', tone: 'text-[var(--success)]' },
    { id: 'newsletter', icon: 'heroicons:envelope', title: t('dashboard.activity.newsletterSignup'), description: subscriber?.email ?? '', at: subscriber?.joinedAt ?? '', tone: 'text-[var(--primary)]' },
  ].filter((item) => item.at)
})

const restockBook = (book: AdminBook) => {
  restockBookId.value = book.id
  restockAmount.value = '20'
  restockDialogOpen.value = true
}
const applyRestock = () => {
  const quantity = Number(restockAmount.value)
  const book = selectedBook.value
  if (!book || !Number.isInteger(quantity) || quantity <= 0) return
  book.stock += quantity
  addToast(t('dashboard.restockSuccess', { title: locale.value === 'km' ? book.title.km : book.title.en }), 'success')
  restockDialogOpen.value = false
}
const exportOrders = () => {
  const escape = (value: string) => `"${value.replaceAll('"', '""')}"`
  const headers = [t('orders.number'), t('common.customer'), t('common.date'), t('common.total'), t('common.status')]
  const lines = rangeOrders.value.map((order) => [
    order.number,
    admin.data.value.customers.find((customer) => customer.id === order.customerId)?.name ?? '',
    formatDate(order.placedAt),
    formatMoney(getOrderTotalUsdCents(order), 'USD'),
    t(`status.${order.status}`),
  ].map(escape).join(','))
  const blob = new Blob([[headers.map(escape).join(','), ...lines].join('\r\n')], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'orders.csv'
  link.click()
  URL.revokeObjectURL(url)
}

useHead(() => ({ title: `${t('navigation.dashboard')} | ${t('app.name')}` }))
</script>

<template>
  <div>
    <AdminPageHeader :title="t('app.welcome', { name: admin.data.value.profile.name })" :description="t('app.dashboardDescription')">
      <template #actions>
        <AdminSelect v-model="range" :options="rangeOptions" :aria-label="t('dashboard.range')" />
        <div v-if="range === 'custom'" class="flex flex-wrap gap-2">
          <AdminDatePicker v-model="customStart" id="dashboard-start" :label="t('common.startDate')" />
          <AdminDatePicker v-model="customEnd" id="dashboard-end" :label="t('common.endDate')" />
        </div>
      </template>
    </AdminPageHeader>

    <AdminPageState :state="view.status" @retry="view.retry">
      <div class="grid min-w-0 gap-5">
        <section class="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3" :aria-label="t('dashboard.keyMetrics')">
          <AdminStatCard
            v-for="stat in stats"
            :key="stat.label"
            :label="stat.label"
            :value="stat.value"
            :icon="stat.icon"
            :trend="stat.trend"
            :trend-up="stat.trendUp"
            :comparison="t('dashboard.versusPrevious')"
          />
        </section>

        <section class="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(260px,0.8fr)]">
          <AdminChartCard :title="chartTitle" :points="chartPoints" :format-value="chartValue">
            <template #actions>
              <AdminTabs v-model="chartMode" :tabs="chartTabs" :label="t('dashboard.chartMode')" />
            </template>
          </AdminChartCard>

          <section class="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
            <h2 class="font-serif text-lg font-semibold">{{ t('dashboard.ordersByStatus') }}</h2>
            <div v-if="rangeOrders.length" class="mt-4 grid grid-cols-[132px_minmax(0,1fr)] items-center gap-4">
              <div class="relative">
                <svg viewBox="0 0 120 120" class="h-32 w-32 -rotate-90" role="img" :aria-label="t('common.chartDescription', { title: t('dashboard.ordersByStatus') })">
                  <circle cx="60" cy="60" r="46" fill="none" stroke="var(--cream)" stroke-width="14" />
                  <circle
                    v-for="segment in donutSegments"
                    :key="segment.status"
                    cx="60"
                    cy="60"
                    r="46"
                    fill="none"
                    :stroke="segment.color"
                    stroke-width="14"
                    :stroke-dasharray="segment.dash"
                    :stroke-dashoffset="segment.offset"
                    stroke-linecap="round"
                  >
                    <title>{{ t(`status.${segment.status}`) }}: {{ segment.count }}</title>
                  </circle>
                </svg>
                <span class="absolute inset-0 grid place-content-center text-center">
                  <strong class="font-serif text-2xl tabular-nums">{{ rangeOrders.length }}</strong>
                  <span class="text-[10px] text-[var(--text-muted)]">{{ t('dashboard.orders') }}</span>
                </span>
              </div>
              <ul class="grid gap-2">
                <li v-for="segment in statusTotals.filter((item) => item.count)" :key="segment.status" class="flex min-w-0 items-center justify-between gap-2 text-xs">
                  <span class="flex min-w-0 items-center gap-2">
                    <span class="h-2.5 w-2.5 shrink-0 rounded-full" :style="{ backgroundColor: segment.color }" />
                    <span class="truncate">{{ t(`status.${segment.status}`) }}</span>
                  </span>
                  <span class="font-semibold tabular-nums">{{ segment.count }}</span>
                </li>
              </ul>
            </div>
            <AdminEmptyState v-else :title="t('common.noResults')" :description="t('dashboard.noStatusData')" />
          </section>
        </section>

        <section class="grid min-w-0 gap-5 xl:grid-cols-2">
          <section class="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
            <header class="mb-4 flex items-center justify-between gap-3">
              <h2 class="font-serif text-lg font-semibold">{{ t('dashboard.topBooks') }}</h2>
              <NuxtLink to="/books" class="text-xs font-semibold text-[var(--primary)] hover:underline">{{ t('common.viewAll') }}</NuxtLink>
            </header>
            <ul v-if="topBooks.length" class="grid gap-3">
              <li v-for="(item, index) in topBooks" :key="item.book.id" class="flex min-w-0 items-center gap-3">
                <span class="w-5 shrink-0 text-xs font-semibold text-[var(--text-muted)]">{{ index + 1 }}</span>
                <span class="grid h-12 w-9 shrink-0 place-items-center rounded-md text-[9px] text-white" :style="{ backgroundColor: item.book.coverColor }" :aria-label="locale === 'km' ? item.book.title.km : item.book.title.en">
                  <Icon name="heroicons:book-open" class="h-4 w-4" aria-hidden="true" />
                </span>
                <span class="min-w-0 flex-1">
                  <span class="block truncate text-sm font-semibold">{{ locale === 'km' ? item.book.title.km : item.book.title.en }}</span>
                  <span class="mt-1 block text-xs text-[var(--text-muted)]">{{ t('dashboard.unitsSold', { count: item.units }) }}</span>
                </span>
                <span class="shrink-0 text-xs font-semibold tabular-nums">{{ formatMoney(item.revenue) }}</span>
              </li>
            </ul>
            <AdminEmptyState v-else :title="t('dashboard.noTopBooks')" :description="t('common.noResultsDescription')" />
          </section>

          <section class="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
            <h2 class="mb-4 font-serif text-lg font-semibold">{{ t('dashboard.salesByCategory') }}</h2>
            <ul v-if="categorySales.length" class="grid gap-4">
              <li v-for="item in categorySales" :key="item.category.id" class="grid gap-1.5">
                <div class="flex items-center justify-between gap-3 text-xs">
                  <span class="truncate font-medium">{{ locale === 'km' ? item.category.name.km : item.category.name.en }}</span>
                  <span class="shrink-0 text-[var(--text-muted)]">{{ formatMoney(item.sales) }}</span>
                </div>
                <div class="h-2 overflow-hidden rounded-full bg-[var(--cream)]" role="progressbar" :aria-label="t('dashboard.categorySales', { category: locale === 'km' ? item.category.name.km : item.category.name.en })" aria-valuemin="0" aria-valuemax="100" :aria-valuenow="item.percent">
                  <div class="h-full rounded-full bg-[var(--gold)] transition-[width] duration-150" :style="{ width: `${item.percent}%` }" />
                </div>
              </li>
            </ul>
            <AdminEmptyState v-else :title="t('dashboard.noCategorySales')" :description="t('common.noResultsDescription')" />
          </section>
        </section>

        <section class="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
          <header class="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 class="font-serif text-lg font-semibold">{{ t('dashboard.lowStockAlerts') }}</h2>
              <p class="mt-1 text-xs text-[var(--text-muted)]">{{ t('dashboard.lowStockDescription') }}</p>
            </div>
            <NuxtLink to="/books?stock=low" class="text-xs font-semibold text-[var(--primary)] hover:underline">{{ t('common.viewAll') }}</NuxtLink>
          </header>
          <ul v-if="admin.lowStockBooks.value.length" class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <li v-for="book in admin.lowStockBooks.value" :key="book.id" class="rounded-lg border border-[var(--border)] p-3">
              <div class="flex min-w-0 items-start gap-3">
                <span class="grid h-10 w-8 shrink-0 place-items-center rounded text-white" :style="{ backgroundColor: book.coverColor }">
                  <Icon name="heroicons:book-open" class="h-4 w-4" aria-hidden="true" />
                </span>
                <span class="min-w-0 flex-1">
                  <span class="block truncate text-sm font-semibold">{{ locale === 'km' ? book.title.km : book.title.en }}</span>
                  <span class="mt-1 block text-xs text-[var(--text-muted)]">{{ t('dashboard.stockCount', { count: book.stock, threshold: book.lowStockThreshold }) }}</span>
                </span>
                <AdminBadge :status="book.stock === 0 ? 'outOfStock' : 'low'" />
              </div>
              <div class="mt-3 flex items-center gap-3">
                <div class="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-[var(--cream)]">
                  <div class="h-full rounded-full bg-[var(--warning)]" :style="{ width: `${Math.min(100, (book.stock / Math.max(book.lowStockThreshold, 1)) * 100)}%` }" />
                </div>
                <button type="button" class="shrink-0 text-xs font-semibold text-[var(--primary)] hover:underline" @click="restockBook(book)">{{ t('dashboard.restock') }}</button>
              </div>
            </li>
          </ul>
          <AdminEmptyState v-else :title="t('dashboard.stockHealthy')" :description="t('dashboard.noLowStock')" />
        </section>

        <section class="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
          <header class="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 class="font-serif text-lg font-semibold">{{ t('dashboard.recentOrders') }}</h2>
              <p class="mt-1 text-xs text-[var(--text-muted)]">{{ t('dashboard.recentOrdersDescription') }}</p>
            </div>
            <NuxtLink to="/orders" class="text-xs font-semibold text-[var(--primary)] hover:underline">{{ t('common.viewAll') }}</NuxtLink>
          </header>
          <AdminDataTable :rows="orderRows" :columns="orderColumns" :selectable="false" :initial-page-size="5">
            <template #actions="{ row }">
              <NuxtLink :to="`/orders/${row.id}`" class="text-xs font-semibold text-[var(--primary)] hover:underline">{{ t('common.viewDetails') }}</NuxtLink>
            </template>
          </AdminDataTable>
        </section>

        <section class="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <section class="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
            <h2 class="mb-4 font-serif text-lg font-semibold">{{ t('dashboard.activityFeed') }}</h2>
            <ol v-if="activity.length" class="grid gap-4">
              <li v-for="item in activity" :key="item.id" class="flex min-w-0 gap-3">
                <span class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--cream)]" :class="item.tone">
                  <Icon :name="item.icon" class="h-4 w-4" aria-hidden="true" />
                </span>
                <div class="min-w-0 flex-1">
                  <p class="text-sm font-semibold">{{ item.title }}</p>
                  <p class="mt-0.5 truncate text-xs text-[var(--text-muted)]">{{ item.description }}</p>
                </div>
                <time class="shrink-0 text-[10px] text-[var(--text-muted)]" :datetime="item.at">{{ relativeTime(item.at) }}</time>
              </li>
            </ol>
            <AdminEmptyState v-else :title="t('dashboard.noActivity')" />
          </section>

          <section class="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
            <h2 class="mb-4 font-serif text-lg font-semibold">{{ t('dashboard.quickActions') }}</h2>
            <div class="grid gap-2 sm:grid-cols-2">
              <NuxtLink to="/books/new" class="flex min-h-12 items-center gap-3 rounded-lg border border-[var(--border)] p-3 text-sm font-semibold transition-colors hover:bg-[var(--cream)]">
                <Icon name="heroicons:plus-circle" class="h-5 w-5 text-[var(--gold)]" aria-hidden="true" />{{ t('dashboard.addBook') }}
              </NuxtLink>
              <NuxtLink to="/coupons" class="flex min-h-12 items-center gap-3 rounded-lg border border-[var(--border)] p-3 text-sm font-semibold transition-colors hover:bg-[var(--cream)]">
                <Icon name="heroicons:ticket" class="h-5 w-5 text-[var(--gold)]" aria-hidden="true" />{{ t('dashboard.createCoupon') }}
              </NuxtLink>
              <NuxtLink to="/banners" class="flex min-h-12 items-center gap-3 rounded-lg border border-[var(--border)] p-3 text-sm font-semibold transition-colors hover:bg-[var(--cream)]">
                <Icon name="heroicons:photo" class="h-5 w-5 text-[var(--gold)]" aria-hidden="true" />{{ t('dashboard.addBanner') }}
              </NuxtLink>
              <button type="button" class="flex min-h-12 items-center gap-3 rounded-lg border border-[var(--border)] p-3 text-left text-sm font-semibold transition-colors hover:bg-[var(--cream)]" @click="exportOrders">
                <Icon name="heroicons:arrow-down-tray" class="h-5 w-5 text-[var(--gold)]" aria-hidden="true" />{{ t('dashboard.exportOrders') }}
              </button>
            </div>
          </section>
        </section>
      </div>
    </AdminPageState>

    <AdminModal v-model="restockDialogOpen" :title="t('dashboard.restockTitle')">
      <form class="grid gap-4" @submit.prevent="applyRestock">
        <p v-if="selectedBook" class="text-sm text-[var(--text-muted)]">{{ t('dashboard.restockFor', { title: locale === 'km' ? selectedBook.title.km : selectedBook.title.en }) }}</p>
        <AdminFormField id="restock-quantity" :label="t('dashboard.restockQuantity')" :hint="t('dashboard.restockHint')">
          <AdminInput id="restock-quantity" v-model="restockAmount" type="number" />
        </AdminFormField>
        <div class="flex justify-end gap-2">
          <button type="button" class="rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-semibold" @click="restockDialogOpen = false">{{ t('common.cancel') }}</button>
          <button type="submit" class="rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-[var(--primary-foreground)]">{{ t('dashboard.restock') }}</button>
        </div>
      </form>
    </AdminModal>
  </div>
</template>
