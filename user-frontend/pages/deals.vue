<script setup lang="ts">
import { mockBooks } from '~/lib/mock/books'
import BookCard from '~/components/books/BookCard.vue'
const { t } = useI18n()
const deals = computed(() => mockBooks.filter((book) => book.badge === 'Sale' || book.compare_at_price_usd))
</script>
<template>
  <div class="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
    <h1 class="font-serif text-4xl">{{ t('pages.deals') }}</h1>
    <div class="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
      <BookCard v-for="book in deals" :key="book.id" :book="book"
        @add="useCartStore().add($event)" @wishlist="useWishlistStore().toggle($event)" @quick-view="navigateTo(`/books/${$event.slug}`)" />
    </div>
  </div>
</template>
