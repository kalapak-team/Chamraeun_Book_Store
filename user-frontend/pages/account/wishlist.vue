<script setup lang="ts">
import { mockBooks } from '~/lib/mock/books'
import type { Book } from '~/lib/mock/types'

definePageMeta({ middleware: 'account-auth', layout: 'account' })

const { t } = useI18n()
const account = useAccountMock()
const cart = useCartStore()
const notice = ref('')
const books = computed(() => account.value.wishlistIds.flatMap((id) => mockBooks.filter((book) => book.id === id)))
const removeBook = (book: Book) => {
  account.value.wishlistIds = account.value.wishlistIds.filter((id) => id !== book.id)
  notice.value = t('account.removedFromWishlist', { title: book.title_en })
}
const moveToCart = (book: Book) => {
  const result = cart.add(book)
  notice.value = result === 'outOfStock' ? t('account.bookUnavailable') : t('account.cartUpdated')
}
useHead({ title: `${t('account.wishlist')} | ${t('app.name')}` })
</script>

<template>
  <div class="grid min-w-0 gap-6">
    <header>
      <h1 class="font-serif text-3xl font-semibold">{{ t('account.wishlist') }}</h1>
      <p class="mt-2 text-sm text-[var(--text-muted)]">{{ t('account.wishlistIntro') }}</p>
    </header>
    <p v-if="notice" role="status" class="rounded-xl border border-[var(--success)]/30 bg-[var(--success)]/10 p-4 text-sm">{{ notice }}</p>
    <section v-if="books.length" class="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
      <div class="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
        <AccountBookCard v-for="book in books" :key="book.id" :book="book" action="both" @cart="moveToCart" @remove="removeBook" />
      </div>
    </section>
    <section v-else class="grid justify-items-center gap-3 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-5 py-14 text-center">
      <Icon name="heroicons:heart" class="h-10 w-10 text-[var(--text-muted)]" aria-hidden="true" />
      <h2 class="font-semibold">{{ t('account.noWishlist') }}</h2>
      <p class="max-w-sm text-sm text-[var(--text-muted)]">{{ t('account.noWishlistText') }}</p>
      <NuxtLink to="/books" class="mt-2 rounded-full bg-[var(--primary)] px-5 py-2.5 text-sm font-semibold text-[var(--primary-foreground)]">{{ t('account.startShopping') }}</NuxtLink>
    </section>
  </div>
</template>
