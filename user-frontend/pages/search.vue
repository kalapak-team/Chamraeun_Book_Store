<script setup lang="ts">
import { mockBooks } from '~/lib/mock/books'
import BookCard from '~/components/books/BookCard.vue'
const route = useRoute()
const { t } = useI18n()
const query = computed(() => typeof route.query.q === 'string' ? route.query.q : '')
const results = computed(() => {
  const normalized = query.value.trim().toLowerCase()
  if (!normalized) return []
  return mockBooks.filter((book) => `${book.title_en} ${book.title_km} ${book.author_en} ${book.author_km} ${book.isbn}`.toLowerCase().includes(normalized))
})
useHead({ title: `${t('pages.search')} | ${t('app.name')}` })
</script>
<template>
  <div class="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
    <h1 class="font-serif text-4xl">{{ t('pages.search') }}</h1>
    <form class="mt-6 flex max-w-xl gap-2" @submit.prevent="navigateTo({ path:'/search', query:{ q:($event.target as HTMLFormElement).search?.value } })">
      <label class="sr-only" for="search-page">{{ t('header.search') }}</label>
      <input id="search-page" name="search" type="search" :value="query"
        class="h-12 min-w-0 flex-1 rounded-full border border-[var(--border)] px-5" />
      <button type="submit" class="h-12 rounded-full bg-[var(--primary)] px-5 text-sm font-bold text-white">{{ t('header.search') }}</button>
    </form>
    <div v-if="results.length" class="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
      <BookCard v-for="book in results" :key="book.id" :book="book"
        @add="useCartStore().add($event)" @wishlist="useWishlistStore().toggle($event)" @quick-view="navigateTo(`/books/${$event.slug}`)" />
    </div>
    <p v-else class="mt-10 rounded-xl border border-dashed border-[var(--border)] p-10 text-center text-[var(--text-muted)]">{{ t('states.searchEmpty') }}</p>
  </div>
</template>
