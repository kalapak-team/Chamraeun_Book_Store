<script setup lang="ts">
import type { Book } from '~/lib/mock/types'
import RatingStars from '~/components/ui/RatingStars.vue'
import BookPrice from '~/components/ui/BookPrice.vue'
const props = defineProps<{ book: Book }>()
const emit = defineEmits<{ add: [book: Book]; wishlist: [book: Book]; quickView: [book: Book] }>()
const locale = useLocale()
const { t } = useI18n()
const coverFailed = ref(false)
const coverVisible = computed(() => Boolean(props.book.coverUrl) && !coverFailed.value)
</script>

<template>
  <article class="group min-w-0">
    <div
      class="relative aspect-[2/3] overflow-hidden rounded-lg bg-[var(--surface)] shadow-sm transition duration-300 group-hover:-translate-y-1 group-hover:shadow-xl"
    >
      <NuxtLink :to="`/books/${book.slug}`" class="absolute inset-0" :aria-label="locale === 'km' ? book.title_km : book.title_en">
      <NuxtImg
        v-if="coverVisible"
        :src="props.book.coverUrl ?? undefined"
        :alt="locale === 'km' ? book.title_km : book.title_en"
        width="400"
        height="600"
        fit="cover"
        loading="lazy"
        class="absolute inset-0 h-full w-full object-cover"
        @error="coverFailed = true"
      />
      <div
        v-else
        class="absolute inset-0 p-4"
        :style="{ background: `linear-gradient(145deg, ${book.coverColor}, #1c1a17)` }"
      >
        <div
          class="flex h-full flex-col items-center justify-between rounded-sm border border-white/25 px-3 py-5 text-center text-white"
        >
          <span class="text-[10px] uppercase tracking-[0.28em]">{{
            locale === 'km' ? book.author_km : book.author_en
          }}</span>
          <span class="font-serif text-xl leading-tight">{{
            locale === 'km' ? book.title_km : book.title_en
          }}</span>
          <span class="h-1 w-10 rounded-full" :style="{ background: book.coverAccent }" />
        </div>
      </div>
      </NuxtLink>
      <span
        v-if="book.badge"
        class="absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-bold"
        :class="book.badge === 'New' ? 'bg-[var(--success)] text-white' : 'bg-[var(--gold)] text-[#1c1a17]'"
      >
        {{
          book.badge === 'New'
            ? t('book.new')
            : `-${Math.round((1 - book.price_usd / (book.compare_at_price_usd ?? book.price_usd)) * 100)}%`
        }}
      </span>
      <button
        v-if="!book.inStock"
        type="button"
        class="absolute bottom-3 left-3 rounded-full bg-[var(--surface-raised)] px-3 py-1.5 text-xs font-bold text-[var(--error)] shadow"
        @click="emit('quickView', book)"
      >
        {{ t('book.outOfStock') }}
      </button>
      <button
        v-else
        type="button"
        class="absolute bottom-3 left-1/2 -translate-x-1/2 translate-y-12 whitespace-nowrap rounded-full bg-white px-4 py-2 text-xs font-bold text-[#1c1a17] shadow-lg transition group-hover:translate-y-0"
        @click="emit('quickView', book)"
      >
        {{ t('book.quickView') }}
      </button>
      <button
        type="button"
        class="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-[#1c1a17] shadow-sm transition hover:text-[var(--error)] focus-visible:outline-2 focus-visible:outline-offset-2"
        :aria-label="`Add ${book.title_en} to wishlist`"
        @click="emit('wishlist', book)"
      >
        <Icon name="heroicons:heart" class="h-5 w-5" />
      </button>
    </div>
    <div class="pt-4">
      <p class="text-xs text-[var(--text-muted)]">{{ locale === 'km' ? book.author_km : book.author_en }}</p>
      <h3 class="mt-1 line-clamp-2 min-h-12 font-serif text-lg leading-6">
        {{ locale === 'km' ? book.title_km : book.title_en }}
      </h3>
      <RatingStars :rating="book.rating" :count="book.reviewCount" />
      <div class="mt-3 flex items-end justify-between gap-2">
        <BookPrice :price="book.price_usd" :compare-at="book.compare_at_price_usd" />
        <button
          type="button"
          data-testid="add-to-cart"
          class="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--primary)] text-white transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2"
          :aria-label="`Add ${book.title_en} to cart`"
          @click="emit('add', book)"
        >
          <Icon name="heroicons:shopping-bag" class="h-5 w-5" />
        </button>
      </div>
    </div>
  </article>
</template>
