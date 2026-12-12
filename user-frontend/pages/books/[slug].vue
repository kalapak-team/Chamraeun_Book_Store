<script setup lang="ts">
import { mockBooks } from '~/lib/mock/books'
import BookCard from '~/components/books/BookCard.vue'
import BookPrice from '~/components/ui/BookPrice.vue'
const route = useRoute()
const { t, locale } = useI18n()
const cart = useCartStore()
const wishlist = useWishlistStore()
const book = computed(() => mockBooks.find((item) => item.slug === route.params.slug) ?? mockBooks[0])
const related = computed(() => mockBooks.filter((item) => item.category === book.value.category && item.id !== book.value.id).slice(0, 4))
useHead({ title: `${locale.value === 'km' ? book.value.title_km : book.value.title_en} | ${t('app.name')}` })
</script>

<template>
  <div class="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
    <div class="grid gap-8 md:grid-cols-[400px_1fr]">
      <img :src="book.coverUrl ?? ''" :alt="locale === 'km' ? book.title_km : book.title_en"
        width="400" height="600" class="aspect-[2/3] w-full max-w-[400px] rounded-xl object-cover" />
      <div>
        <p class="text-xs font-bold text-[var(--gold)]">{{ book.category }}</p>
        <h1 class="mt-2 font-serif text-4xl">{{ locale === 'km' ? book.title_km : book.title_en }}</h1>
        <p class="mt-3 text-[var(--text-muted)]">{{ locale === 'km' ? book.author_km : book.author_en }}</p>
        <div class="mt-5"><BookPrice :price="book.price_usd" :compare-at="book.compare_at_price_usd" /></div>
        <p class="mt-6 leading-7 text-[var(--text-muted)]">{{ locale === 'km' ? book.description_km : book.description_en }}</p>
        <dl class="mt-6 grid grid-cols-2 gap-4 rounded-xl border border-[var(--border)] p-4 text-sm">
          <div><dt class="text-[var(--text-muted)]">ISBN</dt><dd class="mt-1">{{ book.isbn }}</dd></div>
          <div><dt class="text-[var(--text-muted)]">{{ t('pages.details') }}</dt><dd class="mt-1">{{ book.pages }} · {{ book.format }}</dd></div>
        </dl>
        <div class="mt-6 flex gap-3">
          <button type="button" class="h-12 flex-1 rounded-full bg-[var(--primary)] text-sm font-bold text-white"
            :disabled="!book.inStock" @click="cart.add(book)">
            {{ book.inStock ? t('book.addToCart') : t('quickView.preOrder') }}
          </button>
          <button type="button" class="grid h-12 w-12 place-items-center rounded-full border border-[var(--border)]"
            :aria-label="t('book.addToWishlist')" @click="wishlist.toggle(book)">
            <Icon name="heroicons:heart" class="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
    <section class="mt-14">
      <h2 class="font-serif text-3xl">{{ t('pages.related') }}</h2>
      <div class="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4">
        <BookCard v-for="item in related" :key="item.id" :book="item"
          @add="cart.add($event)" @wishlist="wishlist.toggle($event)" @quick-view="navigateTo(`/books/${$event.slug}`)" />
      </div>
    </section>
  </div>
</template>
