<script setup lang="ts">
import { mockBooks } from '~/lib/mock/books'
import BookCard from '~/components/books/BookCard.vue'
const route = useRoute()
const { t, locale } = useI18n()
const author = computed(() => mockBooks.find((book) => book.author_en.toLowerCase().replace(/[^a-z0-9]+/g,'-') === route.params.slug) ?? mockBooks[0])
const books = computed(() => mockBooks.filter((book) => book.author_en === author.value.author_en))
useHead({ title: `${locale.value === 'km' ? author.value.author_km : author.value.author_en} | ${t('app.name')}` })
</script>
<template>
  <div class="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
    <h1 class="font-serif text-4xl">{{ locale === 'km' ? author.author_km : author.author_en }}</h1>
    <div class="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4">
      <BookCard v-for="book in books" :key="book.id" :book="book"
        @add="useCartStore().add($event)" @wishlist="useWishlistStore().toggle($event)" @quick-view="navigateTo(`/books/${$event.slug}`)" />
    </div>
  </div>
</template>
