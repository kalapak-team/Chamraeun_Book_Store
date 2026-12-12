<script setup lang="ts">
import { mockBooks } from '~/lib/mock/books'
import BookCard from '~/components/books/BookCard.vue'
const { t } = useI18n()
const route = useRoute()
const category = computed(() => typeof route.query.category === 'string' ? route.query.category : '')
const sort = computed(() => typeof route.query.sort === 'string' ? route.query.sort : 'featured')
const filtered = computed(() => {
  let books = category.value ? mockBooks.filter((book) => book.category === category.value) : [...mockBooks]
  if (sort.value === 'newest') books = books.sort((a, b) => b.publishDate.localeCompare(a.publishDate))
  if (sort.value === 'price-low') books = books.sort((a, b) => a.price_usd - b.price_usd)
  if (sort.value === 'price-high') books = books.sort((a, b) => b.price_usd - a.price_usd)
  return books
})
useHead({ title: `${t('pages.books')} | ${t('app.name')}` })
</script>

<template>
  <div class="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
    <h1 class="font-serif text-4xl">{{ t('pages.books') }}</h1>
    <div class="mt-6 flex flex-wrap gap-2">
      <NuxtLink to="/books" class="rounded-full border border-[var(--border)] px-4 py-2 text-sm"
        :class="{ 'border-[var(--gold)] bg-[var(--cream)]': !category }">{{ t('pages.filterAll') }}</NuxtLink>
      <NuxtLink v-for="name in ['Khmer Literature','Fiction','Children','Education','Self-help','Business','History','Comics']"
        :key="name" :to="{ path:'/books', query:{ category:name } }"
        class="rounded-full border border-[var(--border)] px-4 py-2 text-sm"
        :class="{ 'border-[var(--gold)] bg-[var(--cream)]': category === name }">{{ name }}</NuxtLink>
    </div>
    <div class="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
      <BookCard v-for="book in filtered" :key="book.id" :book="book"
        @add="useCartStore().add($event)" @wishlist="useWishlistStore().toggle($event)" @quick-view="navigateTo(`/books/${$event.slug}`)" />
    </div>
  </div>
</template>
