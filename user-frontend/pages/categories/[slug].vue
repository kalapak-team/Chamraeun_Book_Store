<script setup lang="ts">
import { mockBooks } from '~/lib/mock/books'
import BookCard from '~/components/books/BookCard.vue'
const route = useRoute()
const { t, locale } = useI18n()
const mapping: Record<string, { en:string; km:string }> = {
  'khmer-literature': { en:'Khmer Literature', km:'អក្សរសាស្ត្រខ្មែរ' }, fiction:{en:'Fiction',km:'ប្រលោមលោក'},
  children:{en:'Children',km:'កុមារ'}, education:{en:'Education',km:'ការអប់រំ'}, 'self-help':{en:'Self-help',km:'អភិវឌ្ឍខ្លួន'},
  business:{en:'Business',km:'ពាណិជ្ជកម្ម'}, history:{en:'History',km:'ប្រវត្តិសាស្ត្រ'}, comics:{en:'Comics',km:'ប្រលោមកំប្លែង'},
}
const category = computed(() => mapping[String(route.params.slug)] ?? mapping.fiction!)
const books = computed(() => mockBooks.filter((book) => book.category === category.value!.en))
useHead({ title: `${locale.value === 'km' ? category.value!.km : category.value!.en} | ${t('app.name')}` })
</script>
<template>
  <div class="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
    <h1 class="font-serif text-4xl">{{ locale === 'km' ? category.km : category.en }}</h1>
    <div v-if="books.length" class="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
      <BookCard v-for="book in books" :key="book.id" :book="book"
        @add="useCartStore().add($event)" @wishlist="useWishlistStore().toggle($event)" @quick-view="navigateTo(`/books/${$event.slug}`)" />
    </div>
    <p v-else class="mt-10 rounded-xl border border-dashed border-[var(--border)] p-10 text-center text-[var(--text-muted)]">{{ t('states.empty') }}</p>
  </div>
</template>
