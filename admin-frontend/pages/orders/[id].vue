<script setup lang="ts">
import type { AdminOrder, OrderStatus } from '~/composables/useAdminMock'
import { getOrderTotalUsdCents } from '~/composables/useAdminMock'

type ConfirmableStatus = 'cancelled' | 'refunded'
type PrintKind = 'invoice' | 'packingSlip'

definePageMeta({ middleware: 'auth', layout: 'default' })

const route = useRoute()
const { t, locale } = useI18n()
const admin = useAdminMock()
const { formatMoney, formatDualMoney, formatDate } = useAdminFormat()
const { addToast } = useAdminToast()
const view = useAdminViewState()
const confirmOpen = ref(false)
const pendingStatus = ref<ConfirmableStatus | null>(null)
const noteDraft = ref('')
const printKind = ref<PrintKind>('invoice')

const orderId = computed(() => typeof route.params.id === 'string' ? route.params.id : '')
const order = computed(() => admin.data.value.orders.find((item) => item.id === orderId.value))
const customer = computed(() => order.value ? admin.data.value.customers.find((item) => item.id === order.value?.customerId) : undefined)
const itemRows = computed(() => (order.value?.items ?? []).map((item) => {
  const book = admin.data.value.books.find((record) => record.id === item.bookId)
  return {
    id: item.bookId,
    title: book ? (locale.value === 'km' ? book.title.km : book.title.en) : t('orders.removedBook'),
    quantity: item.quantity,
    unitPrice: item.unitPriceUsdCents,
    lineTotal: item.quantity * item.unitPriceUsdCents,
  }
}))
const subtotalUsdCents = computed(() => (order.value?.items ?? []).reduce((sum, item) => sum + item.unitPriceUsdCents * item.quantity, 0))
const totalUsdCents = computed(() => order.value ? getOrderTotalUsdCents(order.value) : 0)
const transition: Partial<Record<OrderStatus, OrderStatus>> = {
  pending: 'paid',
  paid: 'packed',
  packed: 'shipped',
  shipped: 'delivered',
}
const nextStatus = computed(() => order.value ? transition[order.value.status] : undefined)
const isTerminal = computed(() => order.value?.status === 'cancelled' || order.value?.status === 'refunded')
const timelineStatuses: OrderStatus[] = ['pending', 'paid', 'packed', 'shipped', 'delivered']
const timelineSteps = computed(() => timelineStatuses.map((status) => t(`status.${status}`)))
const timelineIndex = computed(() => Math.max(0, timelineStatuses.indexOf(order.value?.status ?? 'pending')))
const canCancel = computed(() => order.value?.status === 'pending')
const canRefund = computed(() => order.value?.paymentStatus === 'paid' && !isTerminal.value)
const confirmTitle = computed(() => pendingStatus.value ? t(`orders.confirm.${pendingStatus.value}.title`) : '')
const confirmMessage = computed(() => pendingStatus.value ? t(`orders.confirm.${pendingStatus.value}.message`, { number: order.value?.number ?? '' }) : '')
const printDocumentTitle = computed(() => printKind.value === 'invoice' ? t('orders.printInvoice') : t('orders.printPackingSlip'))
const storeName = computed(() => locale.value === 'km' ? admin.data.value.settings.storeName.km : admin.data.value.settings.storeName.en)

watch(order, (value) => {
  noteDraft.value = value?.note ?? ''
}, { immediate: true })

const setStatus = (status: OrderStatus) => {
  const currentOrder = order.value
  if (!currentOrder) return
  currentOrder.status = status
  if (status === 'paid') currentOrder.paymentStatus = 'paid'
  if (status === 'refunded') currentOrder.paymentStatus = 'refunded'
  currentOrder.history.push({ status, at: new Date().toISOString(), actor: admin.data.value.profile.name })
  admin.data.value.audit.unshift({
    id: `audit-${crypto.randomUUID()}`,
    actor: admin.data.value.profile.name,
    action: `order.${status}`,
    entity: 'Order',
    entityId: currentOrder.id,
    at: new Date().toISOString(),
    details: currentOrder.number,
  })
  addToast(t('orders.statusUpdated', { status: t(`status.${status}`) }), 'success')
}
const requestTerminalStatus = (status: ConfirmableStatus) => {
  pendingStatus.value = status
  confirmOpen.value = true
}
const confirmTerminalStatus = () => {
  if (!pendingStatus.value) return
  setStatus(pendingStatus.value)
  pendingStatus.value = null
}
const saveNote = () => {
  if (!order.value) return
  order.value.note = noteDraft.value
  addToast(t('orders.noteSaved'), 'success')
}
const printDocument = async (kind: PrintKind) => {
  printKind.value = kind
  await nextTick()
  window.print()
}

useHead(() => ({ title: `${order.value?.number ?? t('orders.orderDetails')} | ${t('app.name')}` }))
</script>

<template>
  <div>
    <AdminPageHeader :title="order?.number ?? t('orders.orderDetails')" :description="order ? formatDate(order.placedAt) : t('orders.detailDescription')">
      <template v-if="order" #actions>
        <button type="button" class="h-10 rounded-lg border border-[var(--border)] px-3 text-sm font-semibold hover:bg-[var(--cream)]" @click="printDocument('invoice')">
          {{ t('orders.printInvoice') }}
        </button>
        <button type="button" class="h-10 rounded-lg border border-[var(--border)] px-3 text-sm font-semibold hover:bg-[var(--cream)]" @click="printDocument('packingSlip')">
          {{ t('orders.printPackingSlip') }}
        </button>
      </template>
    </AdminPageHeader>

    <AdminPageState :state="view.status" @retry="view.retry">
      <AdminEmptyState v-if="!order" :title="t('orders.notFound')" :description="t('orders.notFoundDescription')">
        <template #action>
          <NuxtLink to="/orders" class="inline-flex h-10 items-center rounded-lg border border-[var(--border)] px-4 text-sm font-semibold hover:bg-[var(--cream)]">
            {{ t('orders.backToOrders') }}
          </NuxtLink>
        </template>
      </AdminEmptyState>

      <div v-else class="grid min-w-0 gap-5">
        <section class="grid gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-3">
              <AdminBadge :status="order.status" />
              <span class="text-sm text-[var(--text-muted)]">{{ t('orders.paymentStatus') }}: {{ t(`status.${order.paymentStatus}`) }}</span>
            </div>
            <div class="flex flex-wrap gap-2">
              <button v-if="nextStatus" type="button" class="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--primary-foreground)] hover:opacity-90" @click="nextStatus && setStatus(nextStatus)">
                {{ t('orders.actions.advance', { status: t(`status.${nextStatus}`) }) }}
              </button>
              <button v-if="canCancel" type="button" class="h-10 rounded-lg border border-[var(--error)]/50 px-4 text-sm font-semibold text-[var(--error)] hover:bg-[var(--error)]/5" @click="requestTerminalStatus('cancelled')">
                {{ t('orders.cancelOrder') }}
              </button>
              <button v-if="canRefund" type="button" class="h-10 rounded-lg border border-[var(--error)]/50 px-4 text-sm font-semibold text-[var(--error)] hover:bg-[var(--error)]/5" @click="requestTerminalStatus('refunded')">
                {{ t('orders.refundOrder') }}
              </button>
            </div>
          </div>
          <AdminStepper v-if="!isTerminal" :steps="timelineSteps" :active-index="timelineIndex" />
          <div v-else class="rounded-lg bg-[var(--cream)] px-4 py-3 text-sm font-semibold">
            {{ t('orders.terminalStatus', { status: t(`status.${order.status}`) }) }}
          </div>
        </section>

        <div class="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.8fr)]">
          <div class="grid min-w-0 content-start gap-5">
            <section class="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
              <header class="border-b border-[var(--border)] px-5 py-4">
                <h2 class="font-serif text-lg font-semibold">{{ t('orders.orderItems') }}</h2>
              </header>
              <div class="overflow-x-auto">
                <table class="w-full min-w-[560px] text-left text-sm">
                  <thead class="bg-[var(--surface-raised)] text-xs text-[var(--text-muted)]">
                    <tr>
                      <th scope="col" class="px-5 py-3">{{ t('common.title') }}</th>
                      <th scope="col" class="px-5 py-3">{{ t('orders.quantity') }}</th>
                      <th scope="col" class="px-5 py-3">{{ t('orders.unitPrice') }}</th>
                      <th scope="col" class="px-5 py-3">{{ t('orders.lineTotal') }}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="item in itemRows" :key="item.id" class="border-t border-[var(--border)]">
                      <td class="max-w-64 truncate px-5 py-3 font-medium">{{ item.title }}</td>
                      <td class="px-5 py-3 tabular-nums">{{ item.quantity }}</td>
                      <td class="px-5 py-3 tabular-nums">{{ formatMoney(item.unitPrice, 'USD') }}</td>
                      <td class="px-5 py-3 font-semibold tabular-nums">{{ formatMoney(item.lineTotal, 'USD') }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div class="ml-auto grid max-w-sm gap-2 border-t border-[var(--border)] p-5 text-sm">
                <div class="flex justify-between gap-4"><span class="text-[var(--text-muted)]">{{ t('orders.subtotal') }}</span><span class="tabular-nums">{{ formatDualMoney(subtotalUsdCents) }}</span></div>
                <div class="flex justify-between gap-4"><span class="text-[var(--text-muted)]">{{ t('orders.shipping') }}</span><span class="tabular-nums">{{ formatDualMoney(order.shippingFeeUsdCents) }}</span></div>
                <div class="flex justify-between gap-4"><span class="text-[var(--text-muted)]">{{ t('orders.discount') }}</span><span class="tabular-nums">−{{ formatDualMoney(order.discountUsdCents) }}</span></div>
                <div class="mt-1 flex justify-between gap-4 border-t border-[var(--border)] pt-3 font-bold"><span>{{ t('common.total') }}</span><span class="text-right tabular-nums">{{ formatDualMoney(totalUsdCents) }}</span></div>
              </div>
            </section>

            <section class="grid gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
              <div class="flex flex-wrap items-center justify-between gap-3">
                <h2 class="font-serif text-lg font-semibold">{{ t('orders.internalNotes') }}</h2>
                <button type="button" class="h-9 rounded-lg bg-[var(--primary)] px-3 text-sm font-semibold text-[var(--primary-foreground)] hover:opacity-90" @click="saveNote">{{ t('orders.saveNote') }}</button>
              </div>
              <AdminTextarea id="order-internal-note" v-model="noteDraft" :placeholder="t('orders.notePlaceholder')" :rows="3" />
            </section>

            <section class="grid gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
              <h2 class="font-serif text-lg font-semibold">{{ t('orders.history') }}</h2>
              <ol class="grid gap-4">
                <li v-for="(entry, index) in [...order.history].reverse()" :key="`${entry.status}-${entry.at}-${index}`" class="flex gap-3">
                  <span class="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[var(--cream)] text-[var(--primary)]">
                    <Icon name="heroicons:check" class="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div class="min-w-0 flex-1">
                    <div class="flex flex-wrap justify-between gap-2">
                      <p class="font-semibold">{{ t(`status.${entry.status}`) }}</p>
                      <time class="text-xs text-[var(--text-muted)]">{{ formatDate(entry.at) }}</time>
                    </div>
                    <p class="mt-1 text-sm text-[var(--text-muted)]">{{ t('orders.changedBy', { name: entry.actor }) }}</p>
                  </div>
                </li>
              </ol>
            </section>
          </div>

          <aside class="grid content-start gap-5">
            <section class="grid gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
              <h2 class="font-serif text-lg font-semibold">{{ t('orders.customerInfo') }}</h2>
              <NuxtLink v-if="customer" :to="`/customers/${customer.id}`" class="font-semibold text-[var(--primary)] hover:underline">{{ customer.name }}</NuxtLink>
              <p v-else class="text-sm text-[var(--text-muted)]">{{ t('common.unknownCustomer') }}</p>
              <p v-if="customer" class="break-all text-sm text-[var(--text-muted)]">{{ customer.email }}</p>
              <p v-if="customer" class="text-sm text-[var(--text-muted)]">{{ customer.phone }}</p>
            </section>
            <section class="grid gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
              <h2 class="font-serif text-lg font-semibold">{{ t('orders.shippingAddress') }}</h2>
              <p class="font-semibold">{{ order.shippingAddress.recipient }}</p>
              <p class="text-sm leading-6 text-[var(--text-muted)]">{{ order.shippingAddress.line }}<br />{{ order.shippingAddress.city }}<br />{{ order.shippingAddress.phone }}</p>
            </section>
            <section class="grid gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
              <h2 class="font-serif text-lg font-semibold">{{ t('orders.billingAddress') }}</h2>
              <p class="font-semibold">{{ order.billingAddress.recipient }}</p>
              <p class="text-sm leading-6 text-[var(--text-muted)]">{{ order.billingAddress.line }}<br />{{ order.billingAddress.city }}<br />{{ order.billingAddress.phone }}</p>
            </section>
            <section class="grid gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
              <h2 class="font-serif text-lg font-semibold">{{ t('orders.paymentInfo') }}</h2>
              <p class="flex justify-between gap-3 text-sm"><span class="text-[var(--text-muted)]">{{ t('common.payment') }}</span><span class="text-right">{{ t(`payments.methods.${order.paymentMethod}`) }}</span></p>
              <p class="flex justify-between gap-3 text-sm"><span class="text-[var(--text-muted)]">{{ t('orders.paymentStatus') }}</span><AdminBadge :status="order.paymentStatus" /></p>
            </section>
          </aside>
        </div>

        <section class="print-document" :aria-label="t('orders.printDocument')">
          <header class="mb-8 flex items-start justify-between gap-6 border-b border-gray-300 pb-5">
            <div>
              <p class="font-serif text-2xl font-bold">{{ storeName }}</p>
              <p class="mt-1 text-sm">{{ printDocumentTitle }}</p>
            </div>
            <div class="text-right">
              <p class="font-semibold">{{ order.number }}</p>
              <p class="mt-1 text-sm">{{ formatDate(order.placedAt) }}</p>
            </div>
          </header>
          <section class="mb-8">
            <h2 class="mb-2 font-semibold">{{ t('orders.shippingAddress') }}</h2>
            <p>{{ order.shippingAddress.recipient }}</p>
            <p>{{ order.shippingAddress.line }}, {{ order.shippingAddress.city }}</p>
            <p>{{ order.shippingAddress.phone }}</p>
          </section>
          <table class="w-full border-collapse text-sm">
            <thead>
              <tr class="border-b border-gray-400 text-left">
                <th class="py-2">{{ t('common.title') }}</th>
                <th class="py-2">{{ t('orders.quantity') }}</th>
                <th v-if="printKind === 'invoice'" class="py-2 text-right">{{ t('orders.unitPrice') }}</th>
                <th v-if="printKind === 'invoice'" class="py-2 text-right">{{ t('orders.lineTotal') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in itemRows" :key="`print-${item.id}`" class="border-b border-gray-200">
                <td class="py-2">{{ item.title }}</td>
                <td class="py-2">{{ item.quantity }}</td>
                <td v-if="printKind === 'invoice'" class="py-2 text-right">{{ formatMoney(item.unitPrice, 'USD') }}</td>
                <td v-if="printKind === 'invoice'" class="py-2 text-right">{{ formatMoney(item.lineTotal, 'USD') }}</td>
              </tr>
            </tbody>
          </table>
          <div v-if="printKind === 'invoice'" class="ml-auto mt-6 grid max-w-xs gap-2 text-sm">
            <p class="flex justify-between"><span>{{ t('orders.subtotal') }}</span><span>{{ formatDualMoney(subtotalUsdCents) }}</span></p>
            <p class="flex justify-between"><span>{{ t('orders.shipping') }}</span><span>{{ formatDualMoney(order.shippingFeeUsdCents) }}</span></p>
            <p class="flex justify-between"><span>{{ t('orders.discount') }}</span><span>−{{ formatDualMoney(order.discountUsdCents) }}</span></p>
            <p class="flex justify-between border-t border-gray-400 pt-2 font-bold"><span>{{ t('common.total') }}</span><span>{{ formatDualMoney(totalUsdCents) }}</span></p>
          </div>
        </section>
      </div>
    </AdminPageState>

    <AdminConfirmDialog
      v-model="confirmOpen"
      :title="confirmTitle"
      :message="confirmMessage"
      destructive
      @confirm="confirmTerminalStatus"
    />
  </div>
</template>

<style scoped>
@media print {
  :global(body *) {
    visibility: hidden !important;
  }

  :global(.print-document),
  :global(.print-document *) {
    visibility: visible !important;
  }

  :global(.print-document) {
    position: fixed;
    inset: 0;
    width: 100%;
    padding: 2rem;
    background: #fff;
    color: #111;
  }
}
</style>
