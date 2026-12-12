<script setup lang="ts">
import type { Book } from '~/lib/mock/types'
import { mockBooks } from '~/lib/mock/books'
import { mockCategories } from '~/lib/mock/categories'
import BookGallery from '~/components/books/BookGallery.vue'
import BookInfo from '~/components/books/BookInfo.vue'
import BookPurchaseBar from '~/components/books/BookPurchaseBar.vue'
import BookCard from '~/components/books/BookCard.vue'
import ScrollCarousel from '~/components/ui/ScrollCarousel.vue'
import SectionHeader from '~/components/ui/SectionHeader.vue'

const route = useRoute()
const requestUrl = useRequestURL()
const { t, locale } = useI18n()
const cart = useCartStore()
const wishlist = useWishlistStore()
const quantity = ref(1)
const purchaseBarVisible = ref(false)
const statusMessage = ref('')
let updatePurchaseBarVisibility: (() => void) | undefined

const slug = computed(() => String(route.params.slug ?? ''))
const book = computed(() => mockBooks.find((item) => item.slug === slug.value) ?? null)
const category = computed(() => book.value
  ? mockCategories.find((item) => item.bookCategory === book.value?.category) ?? null
  : null)
const relatedBooks = computed(() => {
  const currentBook = book.value
  if (!currentBook) return []

  const candidates = [
    mockBooks.filter((item) => item.category === currentBook.category),
    mockBooks.filter((item) => item.author_en === currentBook.author_en),
    mockBooks.filter((item) => item.isBestseller),
    mockBooks.filter((item) => item.isStaffPick),
    mockBooks,
  ]
  const seen = new Set<string>()
  return candidates.flat().filter((item) => {
    if (item.id === currentBook.id || seen.has(item.id)) return false
    seen.add(item.id)
    return true
  }).slice(0, 12)
})
const title = computed(() => {
  if (!book.value) return t('bookDetail.notFoundTitle')
  return locale.value === 'km' ? book.value.title_km : book.value.title_en
})
const description = computed(() => {
  if (!book.value) return t('bookDetail.notFoundDescription')
  return locale.value === 'km' ? book.value.description_km : book.value.description_en
})
const canonical = computed(() => {
  return `${requestUrl.origin}${route.path}`
})
const structuredData = computed(() => {
  if (!book.value) return ''
  const author = book.value.authors?.map((item) => ({
    '@type': 'Person',
    name: locale.value === 'km' ? item.name_km : item.name_en,
  })) ?? [{ '@type': 'Person', name: locale.value === 'km' ? book.value.author_km : book.value.author_en }]
  const product = {
    '@context': 'https://schema.org',
    '@type': 'Book',
    name: title.value,
    image: book.value.coverUrl ? [book.value.coverUrl] : undefined,
    author,
    isbn: book.value.isbn,
    offers: {
      '@type': 'Offer',
      price: book.value.price_usd.toFixed(2),
      priceCurrency: 'USD',
      availability: book.value.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      url: canonical.value,
    },
    aggregateRating: book.value.reviewCount > 0
      ? {
          '@type': 'AggregateRating',
          ratingValue: book.value.rating,
          reviewCount: book.value.reviewCount,
        }
      : undefined,
  }
  const breadcrumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: t('bookDetail.home'), item: `${requestUrl.origin}/` },
      { '@type': 'ListItem', position: 2, name: t('bookDetail.books'), item: `${requestUrl.origin}/books` },
      { '@type': 'ListItem', position: 3, name: title.value, item: canonical.value },
    ],
  }
  return JSON.stringify([product, breadcrumbs]).replace(/</g, '\\u003c')
})

useSeoMeta({
  title: () => `${title.value} | ${t('app.name')}`,
  description: () => description.value.slice(0, 160),
  ogTitle: () => title.value,
  ogDescription: () => description.value.slice(0, 160),
  ogImage: () => book.value?.coverUrl ?? undefined,
  ogType: 'website',
  twitterCard: 'summary_large_image',
})

useHead(() => ({
  link: [{ rel: 'canonical', href: canonical.value }],
  script: structuredData.value
    ? [{ type: 'application/ld+json', innerHTML: structuredData.value }]
    : [],
}))

function handleAdd(amount: number) {
  if (!book.value) return
  const result = cart.add(book.value, amount)
  statusMessage.value = result === 'added'
    ? t('bookDetail.addedToCart', { title: title.value })
    : result === 'maximum'
      ? t('bookDetail.maximumInCart')
      : t('bookDetail.outOfStock')
}

function handleRelatedAdd(recommendedBook: Book) {
  const result = cart.add(recommendedBook)
  const recommendedTitle = locale.value === 'km' ? recommendedBook.title_km : recommendedBook.title_en
  statusMessage.value = result === 'added'
    ? t('bookDetail.addedToCart', { title: recommendedTitle })
    : result === 'maximum'
      ? t('bookDetail.maximumInCart')
      : t('bookDetail.outOfStock')
}

async function handleBuy(amount: number) {
  if (!book.value) return
  const result = cart.add(book.value, amount)
  if (result === 'added') await navigateTo('/checkout')
  else statusMessage.value = result === 'maximum'
    ? t('bookDetail.maximumInCart')
    : t('bookDetail.outOfStock')
}

function scrollToReviews() {
  const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
  document.getElementById('reviews')?.scrollIntoView({ behavior, block: 'start' })
}

watch(book, () => {
  quantity.value = 1
  statusMessage.value = ''
})

onMounted(() => {
  const purchaseActions = document.getElementById('book-purchase-actions')
  if (!purchaseActions) return
  updatePurchaseBarVisibility = () => {
    if (window.innerWidth >= 1024) {
      purchaseBarVisible.value = false
      return
    }

    const actionsBottom = purchaseActions.getBoundingClientRect().bottom
    if (purchaseBarVisible.value ? actionsBottom > 32 : actionsBottom < -32) {
      purchaseBarVisible.value = !purchaseBarVisible.value
    }
  }
  window.addEventListener('scroll', updatePurchaseBarVisibility, { passive: true })
  window.addEventListener('resize', updatePurchaseBarVisibility)
  updatePurchaseBarVisibility()
})

onBeforeUnmount(() => {
  if (!updatePurchaseBarVisibility) return
  window.removeEventListener('scroll', updatePurchaseBarVisibility)
  window.removeEventListener('resize', updatePurchaseBarVisibility)
})
</script>

<template>
  <main class="mx-auto min-h-[60vh] max-w-[1280px] px-4 py-8 pb-32 sm:px-6 lg:px-8 lg:py-10">
    <template v-if="book">
      <nav class="mb-6 text-sm leading-relaxed text-[var(--text-muted)]" :aria-label="t('bookDetail.breadcrumbs')">
        <ol class="flex flex-wrap items-center gap-x-2 gap-y-1">
          <li><NuxtLink to="/" class="rounded-sm hover:text-[var(--text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]">{{ t('bookDetail.home') }}</NuxtLink></li>
          <li aria-hidden="true">›</li>
          <li><NuxtLink to="/books" class="rounded-sm hover:text-[var(--text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]">{{ t('bookDetail.books') }}</NuxtLink></li>
          <li aria-hidden="true">›</li>
          <li v-if="category">
            <NuxtLink :to="`/categories/${category.slug}`" class="rounded-sm hover:text-[var(--text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]">
              {{ locale === 'km' ? category.name_km : category.name_en }}
            </NuxtLink>
          </li>
          <li v-if="category" aria-hidden="true">›</li>
          <li class="line-clamp-1 max-w-full font-medium text-[var(--text)]" aria-current="page">{{ title }}</li>
        </ol>
      </nav>

      <div class="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1fr)] lg:gap-12">
        <BookGallery :book="book" />
        <BookInfo
          :book="book"
          :quantity="quantity"
          :wishlisted="wishlist.has(book.id)"
          @update:quantity="quantity = $event"
          @add="handleAdd"
          @buy="handleBuy"
          @wishlist="wishlist.toggle(book)"
          @reviews="scrollToReviews"
        />
      </div>

      <section id="description" class="mt-12 scroll-mt-24 border-t border-[var(--border)] pt-8">
        <h2 class="font-serif text-2xl text-[var(--text)]">{{ t('bookDetail.description') }}</h2>
        <p class="mt-4 max-w-4xl whitespace-pre-line leading-relaxed text-[var(--text-muted)]">{{ locale === 'km' ? book.description_km : book.description_en }}</p>
        <NuxtLink
          v-if="book.authors?.[0]"
          :to="`/authors/${book.authors[0].slug}`"
          class="mt-5 inline-flex rounded-sm text-sm font-semibold text-[var(--gold)] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
        >
          {{ t('bookDetail.viewBooksBy', { author: locale === 'km' ? book.authors[0].name_km : book.authors[0].name_en }) }}
        </NuxtLink>
      </section>

      <section v-if="relatedBooks.length" class="mt-14 border-t border-[var(--border)] pt-10">
        <SectionHeader :title="t('bookDetail.recommendations')" />
        <ScrollCarousel
          v-if="relatedBooks.length >= 4"
          :label="t('bookDetail.recommendationCarousel')"
          :previous-label="t('bookDetail.previousRecommendations')"
          :next-label="t('bookDetail.nextRecommendations')"
          :progress-label="t('bookDetail.recommendationProgress')"
        >
          <BookCard
            v-for="recommendedBook in relatedBooks"
            :key="recommendedBook.id"
            :book="recommendedBook"
            @add="handleRelatedAdd"
            @wishlist="wishlist.toggle"
            @quick-view="navigateTo(`/books/${$event.slug}`)"
          />
        </ScrollCarousel>
        <div v-else class="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
          <BookCard
            v-for="recommendedBook in relatedBooks"
            :key="recommendedBook.id"
            :book="recommendedBook"
            @add="handleRelatedAdd"
            @wishlist="wishlist.toggle"
            @quick-view="navigateTo(`/books/${$event.slug}`)"
          />
        </div>
      </section>

      <div v-if="statusMessage" class="fixed right-4 top-28 z-50 flex max-w-[calc(100vw-2rem)] items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-4 text-sm leading-relaxed text-[var(--text)] shadow-xl" role="status" aria-live="polite">
        <span>{{ statusMessage }}</span>
        <button type="button" class="shrink-0 rounded-sm text-[var(--text-muted)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]" :aria-label="t('common.close')" @click="statusMessage = ''">
          <Icon name="heroicons:x-mark" class="h-5 w-5" />
        </button>
      </div>
      <BookPurchaseBar
        :book="book"
        :quantity="quantity"
        :visible="purchaseBarVisible"
        @update:quantity="quantity = $event"
        @add="handleAdd"
      />
    </template>

    <section v-else class="mx-auto grid min-h-[50vh] max-w-xl place-items-center py-16 text-center">
      <div>
        <div class="mx-auto grid h-20 w-20 place-items-center rounded-full bg-[var(--gold)]/15 text-[var(--gold)]" aria-hidden="true">
          <Icon name="heroicons:book-open" class="h-10 w-10" />
        </div>
        <h1 class="mt-6 font-serif text-3xl text-[var(--text)]">{{ t('bookDetail.notFoundTitle') }}</h1>
        <p class="mt-3 leading-relaxed text-[var(--text-muted)]">{{ t('bookDetail.notFoundDescription') }}</p>
        <NuxtLink
          to="/books"
          class="mt-6 inline-flex h-12 items-center justify-center rounded-full bg-[var(--primary)] px-6 font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
        >
          {{ t('bookDetail.browseBooks') }}
        </NuxtLink>
      </div>
    </section>
  </main>
</template>
