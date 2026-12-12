<script setup lang="ts">
import { mockBooks } from '~/lib/mock/books'
import type { AccountReview } from '~/composables/useAccountMock'

definePageMeta({ middleware: 'account-auth', layout: 'account' })

const { t, locale } = useI18n()
const account = useAccountMock()
const activeReview = ref<AccountReview | null>(null)
const deleteTarget = ref<AccountReview | null>(null)
const notice = ref('')
const form = reactive({ rating: 5, message: '' })
const reviews = computed(() => account.value.reviews.flatMap((review) => {
  const book = mockBooks.find((item) => item.id === review.bookId)
  return book ? [{ review, book }] : []
}))
const formatDate = (value: string) => new Intl.DateTimeFormat(locale.value === 'km' ? 'km-KH' : 'en-US', {
  year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC',
}).format(new Date(`${value}T00:00:00Z`))
const openEdit = (review: AccountReview) => {
  activeReview.value = review
  form.rating = review.rating
  form.message = review.editedMessage ?? t(`account.${review.messageKey}`)
}
const saveReview = () => {
  if (!activeReview.value) return
  activeReview.value.rating = form.rating
  activeReview.value.editedMessage = form.message.trim()
  activeReview.value = null
  notice.value = t('account.reviewSaved')
}
const deleteReview = () => {
  if (!deleteTarget.value) return
  account.value.reviews = account.value.reviews.filter((review) => review.id !== deleteTarget.value?.id)
  deleteTarget.value = null
  notice.value = t('account.reviewDeleted')
}
useHead({ title: `${t('account.reviews')} | ${t('app.name')}` })
</script>

<template>
  <div class="grid min-w-0 gap-6">
    <header>
      <h1 class="font-serif text-3xl font-semibold">{{ t('account.reviews') }}</h1>
      <p class="mt-2 text-sm text-[var(--text-muted)]">{{ t('account.reviewsIntro') }}</p>
    </header>
    <p v-if="notice" role="status" class="rounded-xl border border-[var(--success)]/30 bg-[var(--success)]/10 p-4 text-sm">{{ notice }}</p>
    <div v-if="reviews.length" class="grid gap-4">
      <article v-for="{ review, book } in reviews" :key="review.id" class="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
        <div class="flex flex-col gap-4 sm:flex-row">
          <NuxtImg v-if="book.coverUrl" :src="book.coverUrl" :alt="t('account.bookCoverAlt', { title: locale === 'km' ? book.title_km : book.title_en })" width="72" height="100" class="h-[100px] w-[72px] shrink-0 rounded-lg object-cover" />
          <div class="min-w-0 flex-1">
            <NuxtLink :to="`/books/${book.slug}`" class="font-serif text-lg font-semibold hover:underline">{{ locale === 'km' ? book.title_km : book.title_en }}</NuxtLink>
            <p class="mt-1 text-sm text-[var(--text-muted)]">{{ t('account.reviewDate', { date: formatDate(review.createdAt) }) }}</p>
            <p class="mt-3 text-sm font-medium" :aria-label="t('account.reviewRating', { rating: review.rating })"><span aria-hidden="true">{{ '★'.repeat(review.rating) }}{{ '☆'.repeat(5 - review.rating) }}</span></p>
            <p class="mt-2 text-sm leading-6">{{ review.editedMessage ?? t(`account.${review.messageKey}`) }}</p>
            <div class="mt-4 flex flex-wrap gap-3">
              <button type="button" class="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-semibold transition-colors duration-150 hover:bg-[var(--cream)]" @click="openEdit(review)">{{ t('account.editReview') }}</button>
              <button type="button" class="rounded-full border border-[var(--danger)]/40 px-4 py-2 text-sm font-semibold text-[var(--danger)] transition-colors duration-150 hover:bg-[var(--danger)]/10" :aria-label="t('account.deleteReviewFor', { title: locale === 'km' ? book.title_km : book.title_en })" @click="deleteTarget = review">{{ t('account.delete') }}</button>
            </div>
          </div>
        </div>
      </article>
    </div>
    <section v-else class="grid justify-items-center gap-3 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-5 py-14 text-center">
      <Icon name="heroicons:star" class="h-10 w-10 text-[var(--text-muted)]" aria-hidden="true" />
      <h2 class="font-semibold">{{ t('account.noReviews') }}</h2><p class="max-w-sm text-sm text-[var(--text-muted)]">{{ t('account.noReviewsText') }}</p>
      <NuxtLink to="/books" class="mt-2 rounded-full bg-[var(--primary)] px-5 py-2.5 text-sm font-semibold text-[var(--primary-foreground)]">{{ t('account.startShopping') }}</NuxtLink>
    </section>

    <div v-if="activeReview" class="fixed inset-0 z-[var(--z-index-overlay)] grid place-items-center overflow-y-auto bg-black/50 p-4" @click.self="activeReview = null">
      <section role="dialog" aria-modal="true" :aria-labelledby="'edit-review-title'" class="my-4 w-full max-w-lg rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-xl">
        <h2 id="edit-review-title" class="font-serif text-xl font-semibold">{{ t('account.editReview') }}</h2>
        <form class="mt-5 grid gap-4" @submit.prevent="saveReview">
          <label class="grid gap-2 text-sm">{{ t('account.rating') }}<select v-model.number="form.rating" class="h-11 rounded-lg border border-[var(--border)] bg-[var(--page-bg)] px-3"><option v-for="rating in [5, 4, 3, 2, 1]" :key="rating" :value="rating">{{ t('account.starCount', { count: rating }) }}</option></select></label>
          <label class="grid gap-2 text-sm">{{ t('account.writeReview') }}<textarea v-model="form.message" required rows="5" class="rounded-lg border border-[var(--border)] bg-[var(--page-bg)] p-3 outline-none focus:border-[var(--gold)]" /></label>
          <div class="flex justify-end gap-3"><button type="button" class="rounded-full border border-[var(--border)] px-4 py-2.5 text-sm font-semibold" @click="activeReview = null">{{ t('account.cancel') }}</button><button type="submit" class="rounded-full bg-[var(--primary)] px-5 py-2.5 text-sm font-semibold text-[var(--primary-foreground)]">{{ t('account.saveReview') }}</button></div>
        </form>
      </section>
    </div>
    <div v-if="deleteTarget" class="fixed inset-0 z-[var(--z-index-overlay)] grid place-items-center bg-black/50 p-4" @click.self="deleteTarget = null">
      <section role="alertdialog" aria-modal="true" :aria-labelledby="'delete-review-title'" class="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-xl">
        <h2 id="delete-review-title" class="font-serif text-xl font-semibold">{{ t('account.deleteReview') }}</h2><p class="mt-3 text-sm text-[var(--text-muted)]">{{ t('account.deleteReviewText') }}</p>
        <div class="mt-6 flex justify-end gap-3"><button type="button" class="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-semibold" @click="deleteTarget = null">{{ t('account.cancel') }}</button><button type="button" class="rounded-full bg-[var(--danger)] px-4 py-2 text-sm font-semibold text-[var(--danger-foreground)]" @click="deleteReview">{{ t('account.delete') }}</button></div>
      </section>
    </div>
  </div>
</template>
