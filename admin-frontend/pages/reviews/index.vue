<script setup lang="ts">
definePageMeta({ layout: 'default' })

const { t, locale } = useI18n()
const admin = useAdminMock()
const { formatDate } = useAdminFormat()
const { addToast } = useAdminToast()
const view = useAdminViewState()
const filters = computed(() => [
  { id: 'all', label: t('common.all') },
  { id: 'pending', label: t('status.pending') },
  { id: 'approved', label: t('status.approved') },
  { id: 'hidden', label: t('status.hidden') },
])
const rows = computed(() => admin.data.value.reviews.map((review) => {
  const book = admin.data.value.books.find((item) => item.id === review.bookId)
  const customer = admin.data.value.customers.find((item) => item.id === review.customerId)
  return {
    id: review.id,
    title: review.title,
    book: book ? (locale.value === 'km' ? book.title.km : book.title.en) : t('reviews.removedBook'),
    customer: customer?.name ?? t('common.unknownCustomer'),
    rating: review.rating,
    verified: review.verified ? 'verified' : 'unverified',
    date: formatDate(review.createdAt),
    status: review.status,
  }
}))
const columns = computed(() => [
  { key: 'title', label: t('reviews.review'), sortable: true },
  { key: 'book', label: t('common.book'), sortable: true },
  { key: 'customer', label: t('common.customer'), sortable: true },
  { key: 'rating', label: t('reviews.rating'), sortable: true, format: (value: string | number | boolean | null) => `${Number(value)} / 5` },
  { key: 'verified', label: t('reviews.purchase'), status: true },
  { key: 'date', label: t('common.date'), sortable: true },
  { key: 'status', label: t('common.status'), status: true },
])
const setReviewStatus = (id: string, status: 'approved' | 'hidden') => {
  const review = admin.data.value.reviews.find((item) => item.id === id)
  if (!review) return
  review.status = status
  addToast(t('reviews.statusUpdated', { status: t(`status.${status}`) }), 'success')
}
const remove = (id: string) => {
  if (!window.confirm(t('reviews.confirmDelete'))) return
  admin.data.value.reviews = admin.data.value.reviews.filter((review) => review.id !== id)
  addToast(t('reviews.deleted'), 'success')
}

useHead(() => ({ title: `${t('navigation.reviews')} | ${t('app.name')}` }))
</script>

<template>
  <div>
    <AdminPageHeader :title="t('navigation.reviews')" :description="t('reviews.description')" />
    <AdminPageState :state="view.status" @retry="view.retry">
      <AdminDataTable
        :rows="rows"
        :columns="columns"
        :filters="filters"
        filter-key="status"
        :selectable="false"
        :empty-title="t('reviews.emptyTitle')"
        :empty-description="t('reviews.emptyDescription')"
      >
        <template #actions="{ row }">
          <div class="flex flex-wrap justify-end gap-1">
            <button type="button" class="rounded-md px-2 py-1 text-xs font-semibold text-[var(--success)] hover:bg-[var(--cream)]" @click="setReviewStatus(row.id, 'approved')">{{ t('reviews.approve') }}</button>
            <button type="button" class="rounded-md px-2 py-1 text-xs font-semibold hover:bg-[var(--cream)]" @click="setReviewStatus(row.id, 'hidden')">{{ t('reviews.hide') }}</button>
            <button type="button" class="rounded-md px-2 py-1 text-xs font-semibold text-[var(--error)] hover:bg-[var(--cream)]" @click="remove(row.id)">{{ t('common.delete') }}</button>
          </div>
        </template>
      </AdminDataTable>
    </AdminPageState>
  </div>
</template>
