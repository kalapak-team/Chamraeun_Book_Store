<script setup lang="ts">
import BookCard from '~/components/books/BookCard.vue'
import UiBreadcrumbs from '~/components/ui/UiBreadcrumbs.vue'
import { getCategoryName, mockCategories } from '~/lib/mock/categories'
import { mockBooks } from '~/lib/mock/books'

const route = useRoute()
const { t, locale } = useI18n()
const selectedCategory = mockCategories.find((item) => item.slug === String(route.params.slug))

if (!selectedCategory) {
  throw createError({ statusCode: 404, statusMessage: t('error.notFound') })
}

const category = selectedCategory
const categoryName = computed(() => getCategoryName(category, locale.value))
const books = computed(() => mockBooks.filter((book) => book.category === category.bookCategory))
const breadcrumbs = computed(() => [
  { label: t('header.home'), href: '/' },
  { label: t('pages.categories'), href: '/categories' },
  { label: categoryName.value },
])

useHead({
  title: `${categoryName.value} | ${t('app.name')}`,
  meta: [{ name: 'description', content: t('categoriesPage.description') }],
})
</script>

<template>
  <main class="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
    <UiBreadcrumbs :items="breadcrumbs" :label="t('account.breadcrumbs')" />
    <header class="mt-5">
      <h1 class="font-serif text-4xl text-[var(--text)] sm:text-5xl">
        {{ categoryName }}
      </h1>
    </header>

    <div v-if="books.length" class="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
      <BookCard
        v-for="book in books"
        :key="book.id"
        :book="book"
        @add="useCartStore().add($event)"
        @wishlist="useWishlistStore().toggle($event)"
        @quick-view="navigateTo(`/books/${$event.slug}`)"
      />
    </div>
    <p
      v-else
      class="mt-10 rounded-xl border border-dashed border-[var(--border)] p-10 text-center leading-relaxed text-[var(--text-muted)]"
    >
      {{ t('states.empty') }}
    </p>
  </main>
</template>
