<script setup lang="ts">
import { mockBooks } from '~/lib/mock/books'
import BookCard from '~/components/books/BookCard.vue'
const { t } = useI18n()
const wishlist = useWishlistStore()
const books = computed(() => mockBooks.filter((book) => wishlist.ids.includes(book.id)))
</script>
<template>
  <div class="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
    <h1 class="font-serif text-4xl">{{ t('pages.wishlist') }}</h1>
    <div v-if="books.length" class="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
      <BookCard v-for="book in books" :key="book.id" :book="book"
        @add="useCartStore().add($event)" @wishlist="wishlist.toggle($event)" @quick-view="navigateTo(`/books/${$event.slug}`)" />
    </div>
    <p v-else class="mt-10 rounded-xl border border-dashed border-[var(--border)] p-10 text-center text-[var(--text-muted)]">{{ t('pages.noWishlist') }}</p>
  </div>
</template>
