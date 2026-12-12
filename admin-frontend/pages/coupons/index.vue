<script setup lang="ts">
import type { AdminCoupon } from '~/composables/useAdminMock'

interface CouponForm {
  id: string
  code: string
  kind: AdminCoupon['kind']
  value: string
  minimum: string
  usageLimit: string
  startsAt: string
  endsAt: string
  active: boolean
}

definePageMeta({ layout: 'default' })

const { t } = useI18n()
const admin = useAdminMock()
const { formatMoney, formatDate } = useAdminFormat()
const { addToast } = useAdminToast()
const view = useAdminViewState()
const modalOpen = ref(false)
const form = ref<CouponForm | null>(null)
const error = ref('')
const typeOptions = computed(() => [
  { value: 'percent', label: t('coupons.percent') },
  { value: 'fixed', label: t('coupons.fixed') },
])
const columns = computed(() => [
  { key: 'code', label: t('coupons.code'), sortable: true },
  { key: 'type', label: t('coupons.type') },
  { key: 'value', label: t('coupons.value'), sortable: true },
  { key: 'minimum', label: t('coupons.minimumOrder') },
  { key: 'usage', label: t('coupons.usage'), sortable: true },
  { key: 'dates', label: t('coupons.validDates') },
  { key: 'status', label: t('common.status'), status: true },
])
const rows = computed(() => admin.data.value.coupons.map((coupon) => ({
  id: coupon.id,
  code: coupon.code,
  type: t(`coupons.${coupon.kind}`),
  value: coupon.kind === 'percent' ? `${coupon.value}%` : formatMoney(coupon.value, 'USD'),
  minimum: formatMoney(coupon.minOrderUsdCents, 'USD'),
  usage: `${coupon.used} / ${coupon.usageLimit}`,
  dates: `${formatDate(coupon.startsAt)} – ${formatDate(coupon.endsAt)}`,
  status: coupon.active ? 'active' : 'inactive',
})))
const openNew = () => {
  form.value = {
    id: '',
    code: '',
    kind: 'percent',
    value: '10',
    minimum: '0',
    usageLimit: '100',
    startsAt: new Date().toISOString().slice(0, 10),
    endsAt: `${new Date().getFullYear()}-12-31`,
    active: true,
  }
  error.value = ''
  modalOpen.value = true
}
const openEdit = (id: string) => {
  const coupon = admin.data.value.coupons.find((item) => item.id === id)
  if (!coupon) return
  form.value = {
    id: coupon.id,
    code: coupon.code,
    kind: coupon.kind,
    value: coupon.kind === 'fixed' ? (coupon.value / 100).toFixed(2) : String(coupon.value),
    minimum: (coupon.minOrderUsdCents / 100).toFixed(2),
    usageLimit: String(coupon.usageLimit),
    startsAt: coupon.startsAt,
    endsAt: coupon.endsAt,
    active: coupon.active,
  }
  error.value = ''
  modalOpen.value = true
}
const save = () => {
  if (!form.value) return
  const enteredValue = Number(form.value.value)
  const minimum = Number(form.value.minimum)
  const usageLimit = Number(form.value.usageLimit)
  if (!form.value.code.trim() || !Number.isFinite(enteredValue) || enteredValue <= 0 || !Number.isFinite(minimum) || minimum < 0 || !Number.isInteger(usageLimit) || usageLimit < 1 || form.value.startsAt > form.value.endsAt) {
    error.value = t('coupons.validation')
    return
  }
  if (form.value.kind === 'percent' && enteredValue > 100) {
    error.value = t('coupons.percentValidation')
    return
  }
  const value = form.value.kind === 'fixed' ? Math.round(enteredValue * 100) : enteredValue
  const existing = admin.data.value.coupons.find((item) => item.id === form.value?.id)
  const coupon: AdminCoupon = {
    id: existing?.id ?? `coupon-${crypto.randomUUID()}`,
    code: form.value.code.trim().toUpperCase(),
    kind: form.value.kind,
    value,
    minOrderUsdCents: Math.round(minimum * 100),
    usageLimit,
    used: existing?.used ?? 0,
    startsAt: form.value.startsAt,
    endsAt: form.value.endsAt,
    active: form.value.active,
  }
  if (existing) Object.assign(existing, coupon)
  else admin.data.value.coupons.unshift(coupon)
  modalOpen.value = false
  addToast(t(existing ? 'coupons.updated' : 'coupons.created'), 'success')
}
const toggleActive = (id: string) => {
  const coupon = admin.data.value.coupons.find((item) => item.id === id)
  if (coupon) coupon.active = !coupon.active
}
const remove = (id: string) => {
  if (!window.confirm(t('coupons.confirmDelete'))) return
  admin.data.value.coupons = admin.data.value.coupons.filter((coupon) => coupon.id !== id)
  addToast(t('coupons.deleted'), 'success')
}

useHead(() => ({ title: `${t('navigation.coupons')} | ${t('app.name')}` }))
</script>

<template>
  <div>
    <AdminPageHeader :title="t('navigation.coupons')" :description="t('coupons.description')">
      <template #actions>
        <button type="button" class="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--primary-foreground)] hover:opacity-90" @click="openNew">
          <Icon name="heroicons:plus" class="h-4 w-4" aria-hidden="true" />{{ t('coupons.add') }}
        </button>
      </template>
    </AdminPageHeader>
    <AdminPageState :state="view.status" @retry="view.retry">
      <AdminDataTable :rows="rows" :columns="columns" :selectable="false" :empty-title="t('coupons.emptyTitle')" :empty-description="t('coupons.emptyDescription')">
        <template #empty-action><button type="button" class="h-10 rounded-lg bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--primary-foreground)]" @click="openNew">{{ t('coupons.add') }}</button></template>
        <template #actions="{ row }">
          <div class="flex justify-end gap-1">
            <button type="button" class="rounded-md px-2 py-1 text-xs font-semibold hover:bg-[var(--cream)]" @click="openEdit(row.id)">{{ t('common.edit') }}</button>
            <button type="button" class="rounded-md px-2 py-1 text-xs font-semibold hover:bg-[var(--cream)]" @click="toggleActive(row.id)">{{ row.status === 'active' ? t('common.disable') : t('common.enable') }}</button>
            <button type="button" class="rounded-md px-2 py-1 text-xs font-semibold text-[var(--error)] hover:bg-[var(--cream)]" @click="remove(row.id)">{{ t('common.delete') }}</button>
          </div>
        </template>
      </AdminDataTable>
    </AdminPageState>

    <AdminModal v-model="modalOpen" :title="t(form?.id ? 'coupons.edit' : 'coupons.add')">
      <form v-if="form" class="grid gap-4" @submit.prevent="save">
        <p v-if="error" class="rounded-lg bg-[var(--error)]/10 p-3 text-sm text-[var(--error)]" role="alert">{{ error }}</p>
        <AdminFormField id="coupon-code" :label="t('coupons.code')" required><AdminInput id="coupon-code" v-model="form.code" /></AdminFormField>
        <div class="grid gap-4 sm:grid-cols-2">
          <AdminFormField id="coupon-kind" :label="t('coupons.type')"><AdminSelect id="coupon-kind" v-model="form.kind" :options="typeOptions" /></AdminFormField>
          <AdminFormField id="coupon-value" :label="t('coupons.value')"><AdminInput id="coupon-value" v-model="form.value" type="number" /></AdminFormField>
          <AdminFormField id="coupon-minimum" :label="t('coupons.minimumOrderUsd')"><AdminInput id="coupon-minimum" v-model="form.minimum" type="number" /></AdminFormField>
          <AdminFormField id="coupon-usage" :label="t('coupons.usageLimit')"><AdminInput id="coupon-usage" v-model="form.usageLimit" type="number" /></AdminFormField>
          <AdminDatePicker v-model="form.startsAt" id="coupon-start" :label="t('common.startDate')" />
          <AdminDatePicker v-model="form.endsAt" id="coupon-end" :label="t('common.endDate')" />
        </div>
        <AdminSwitch v-model="form.active" :label="t('common.active')" />
        <div class="flex justify-end gap-2">
          <button type="button" class="h-10 rounded-lg border border-[var(--border)] px-4 text-sm font-semibold" @click="modalOpen = false">{{ t('common.cancel') }}</button>
          <button type="submit" class="h-10 rounded-lg bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--primary-foreground)]">{{ t('common.save') }}</button>
        </div>
      </form>
    </AdminModal>
  </div>
</template>
