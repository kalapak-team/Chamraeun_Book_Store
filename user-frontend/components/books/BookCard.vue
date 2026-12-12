<script setup lang="ts">
import type { Book } from '~/lib/mock/types'
import RatingStars from '~/components/ui/RatingStars.vue'
import BookPrice from '~/components/ui/BookPrice.vue'
import BookCover from '~/components/books/BookCover.vue'

const props = defineProps<{ book: Book }>()
const emit = defineEmits<{ add: [book: Book]; wishlist: [book: Book]; quickView: [book: Book] }>()
const locale = useLocale()
const { t } = useI18n()
const wishlist = useWishlistStore()
const title = computed(() => locale.value === 'km' ? props.book.title_km : props.book.title_en)
const author = computed(() => locale.value === 'km' ? props.book.author_km : props.book.author_en)
const discount = computed(() => Math.round(
  (1 - props.book.price_usd / (props.book.compare_at_price_usd ?? props.book.price_usd)) * 100,
))
</script>

<template>
  <article class="group min-w-0 rounded-lg transition duration-200 hover:-translate-y-0.5 hover:shadow-none motion-reduce:transition-none motion-reduce:hover:translate-y-0">
    <div class="relative">
      <NuxtLink
        :to="`/books/${book.slug}`"
        class="block overflow-hidden rounded-lg"
        :aria-label="title"
      >
        <BookCover
          :image-url="book.coverUrl"
          :title="title"
          :author="author"
          :alt="t('book.coverAlt', { title, author })"
          :cover-color="book.coverColor"
          :cover-accent="book.coverAccent"
          size="large"
        />
      </NuxtLink>
      <span
        v-if="book.badge"
        class="pointer-events-none absolute left-3 top-3 max-w-[calc(100%-4rem)] rounded-full px-2.5 py-1 text-[11px] font-bold"
        :class="book.badge === 'New' ? 'bg-[var(--success)] text-white' : 'bg-[var(--gold)] text-[#1c1a17]'"
      >
        {{ book.badge === 'New' ? t('book.new') : `-${discount}%` }}
      </span>
      <button
        type="button"
        class="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-[var(--surface-raised)] text-[var(--text)] shadow-sm transition hover:text-[var(--error)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
        :aria-label="wishlist.has(book.id) ? t('book.removeFromWishlistLabel', { title }) : t('book.addToWishlistLabel', { title })"
        :aria-pressed="wishlist.has(book.id)"
        @click="emit('wishlist', book)"
      >
        <Icon :name="wishlist.has(book.id) ? 'heroicons:heart-solid' : 'heroicons:heart'" class="h-5 w-5" />
      </button>
      <button
        type="button"
        class="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[var(--surface-raised)] px-4 py-2 text-xs font-bold text-[var(--text)] shadow-sm transition duration-200 group-hover:translate-y-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)] motion-reduce:transition-none motion-reduce:translate-y-0"
        :class="book.inStock ? 'translate-y-12' : ''"
        :aria-label="t('book.quickViewTitle', { title })"
        @click="emit('quickView', book)"
      >
        {{ book.inStock ? t('book.quickView') : t('book.outOfStock') }}
      </button>
    </div>
    <div class="pt-4">
      <p class="line-clamp-1 text-xs leading-relaxed text-[var(--text-muted)]">{{ author }}</p>
      <h3 class="mt-1 min-h-[3.375rem] font-serif text-lg leading-[1.5]">
        <NuxtLink
          :to="`/books/${book.slug}`"
          class="line-clamp-2 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
        >
          {{ title }}
        </NuxtLink>
      </h3>
      <RatingStars :rating="book.rating" :count="book.reviewCount" />
      <div class="mt-3 flex items-end justify-between gap-2">
        <div class="book-card-price">
          <BookPrice :price="book.price_usd" :compare-at="book.compare_at_price_usd" />
        </div>
        <button
          type="button"
          data-testid="add-to-cart"
          class="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--primary)] text-white transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
          :aria-label="t('book.addToCartLabel', { title })"
          @click="emit('add', book)"
        >
          <Icon name="heroicons:shopping-bag" class="h-5 w-5" />
        </button>
      </div>
    </div>
  </article>
</template>

<style scoped>
.book-card-price :deep(p) {
  font-size: 0.875rem;
  line-height: 1.5;
}
</style>
