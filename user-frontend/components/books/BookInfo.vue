<script setup lang="ts">
import type { Book } from '~/lib/mock/types'
import { mockCategories } from '~/lib/mock/categories'
import RatingStars from '~/components/ui/RatingStars.vue'

const props = defineProps<{
  book: Book
  quantity: number
  wishlisted: boolean
}>()
const emit = defineEmits<{
  'update:quantity': [quantity: number]
  add: [quantity: number]
  buy: [quantity: number]
  wishlist: []
  reviews: []
}>()

const locale = useLocale()
const { t } = useI18n()
const { usd, khr, format } = useMoney()
const route = useRoute()
const requestUrl = useRequestURL()
const toast = ref('')
const copyFailed = ref(false)
const title = computed(() => locale.value === 'km' ? props.book.title_km : props.book.title_en)
const author = computed(() => locale.value === 'km' ? props.book.author_km : props.book.author_en)
const description = computed(() => locale.value === 'km' ? props.book.description_km : props.book.description_en)
const subtitle = computed(() => locale.value === 'km' ? props.book.subtitle_km : props.book.subtitle_en)
const publisher = computed(() => locale.value === 'km' ? props.book.publisher_km : props.book.publisher_en)
const shareUrl = computed(() => `${requestUrl.origin}${route.path}`)
const category = computed(() => mockCategories.find((item) => item.bookCategory === props.book.category))
const maxQuantity = computed(() => Math.max(props.book.stock, 1))
const stockLabel = computed(() => {
  if (props.book.preOrder) return t('bookDetail.preOrder')
  if (!props.book.inStock || props.book.stock <= 0) return t('bookDetail.outOfStock')
  if (props.book.stock <= 3) return t('bookDetail.onlyLeft', { count: props.book.stock })
  return t('bookDetail.inStock')
})
const discount = computed(() => props.book.compare_at_price_usd
  ? Math.round((1 - props.book.price_usd / props.book.compare_at_price_usd) * 100)
  : 0)
const cart = useCartStore()
const paymentMethods = computed(() => [
  t('bookDetail.paymentKhqr'),
  t('bookDetail.paymentAba'),
])
const shippingProgress = computed(() => Math.min(
  100,
  ((cart.subtotalUsd + props.book.price_usd * props.quantity) / cart.freeShippingThresholdUsd) * 100,
))

function setQuantity(value: number) {
  emit('update:quantity', Math.max(1, Math.min(maxQuantity.value, value)))
}

function jumpToDescription() {
  const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
  document.getElementById('description')?.scrollIntoView({ behavior, block: 'start' })
}

async function copyLink() {
  copyFailed.value = false
  try {
    await navigator.clipboard.writeText(shareUrl.value)
    toast.value = t('bookDetail.linkCopied')
  } catch {
    copyFailed.value = true
    toast.value = t('bookDetail.copyFailed')
  }
}

function clearToast() {
  toast.value = ''
}
</script>

<template>
  <section class="min-w-0">
    <NuxtLink
      v-if="category"
      :to="`/categories/${category.slug}`"
      class="inline-flex rounded-sm text-sm font-semibold text-[var(--gold)] hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
    >
      {{ locale === 'km' ? category.name_km : category.name_en }}
    </NuxtLink>
    <h1 class="mt-2 font-serif text-3xl leading-[1.5] text-[var(--text)] sm:text-4xl">{{ title }}</h1>
    <p v-if="subtitle" class="mt-2 text-base leading-relaxed text-[var(--text-muted)]">{{ subtitle }}</p>
    <p class="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
      {{ t('bookDetail.by') }}
      <NuxtLink
        :to="`/authors/${book.authors?.[0]?.slug ?? book.author_en.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`"
        class="font-semibold text-[var(--text)] underline decoration-[var(--gold)] underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
      >
        {{ author }}
      </NuxtLink>
      <span v-if="publisher"> · {{ t('bookDetail.publishedBy', { publisher }) }}</span>
    </p>

    <button
      type="button"
      class="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-sm text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--gold)]"
      :aria-label="t('bookDetail.readReviews', book.reviewCount)"
      @click="emit('reviews')"
    >
      <RatingStars :rating="book.rating" :count="book.reviewCount" />
      <span class="text-sm text-[var(--text-muted)]">{{ book.rating.toFixed(1) }} · {{ t('bookDetail.reviewCount', book.reviewCount) }}</span>
    </button>

    <div class="mt-5 flex flex-wrap items-end gap-x-3 gap-y-1">
      <span class="text-3xl font-bold tabular-nums text-[var(--text)]">{{ format(book.price_usd) }}</span>
      <span
        v-if="book.compare_at_price_usd"
        class="pb-1 text-base tabular-nums text-[var(--text-muted)] line-through"
      >
        {{ format(book.compare_at_price_usd) }}
      </span>
      <span
        v-if="discount"
        class="mb-1 rounded-full bg-[var(--gold)] px-2.5 py-1 text-xs font-bold text-[#1c1a17]"
      >
        -{{ discount }}%
      </span>
      <span class="w-full text-sm font-medium leading-relaxed text-[var(--text-muted)]">{{ khr(book.price_usd) }}</span>
      <span class="sr-only">{{ usd(book.price_usd) }}</span>
    </div>

    <p class="mt-5 line-clamp-4 leading-relaxed text-[var(--text-muted)]">{{ description }}</p>
    <button
      type="button"
      class="mt-2 rounded-sm text-sm font-semibold text-[var(--gold)] underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
      @click="jumpToDescription"
    >
      {{ t('bookDetail.readMore') }}
    </button>

    <dl class="mt-6 grid grid-cols-2 gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:grid-cols-3">
      <div>
        <dt class="flex items-center gap-1.5 text-xs leading-relaxed text-[var(--text-muted)]"><Icon name="heroicons:user" class="h-4 w-4 shrink-0" />{{ t('bookDetail.author') }}</dt>
        <dd class="mt-1 line-clamp-2 text-sm font-medium leading-relaxed text-[var(--text)]">{{ author }}</dd>
      </div>
      <div>
        <dt class="flex items-center gap-1.5 text-xs leading-relaxed text-[var(--text-muted)]"><Icon name="heroicons:building-library" class="h-4 w-4 shrink-0" />{{ t('bookDetail.publisher') }}</dt>
        <dd class="mt-1 line-clamp-2 text-sm font-medium leading-relaxed text-[var(--text)]">{{ publisher ?? t('common.notAvailable') }}</dd>
      </div>
      <div>
        <dt class="flex items-center gap-1.5 text-xs leading-relaxed text-[var(--text-muted)]"><Icon name="heroicons:language" class="h-4 w-4 shrink-0" />{{ t('bookDetail.language') }}</dt>
        <dd class="mt-1 text-sm font-medium leading-relaxed text-[var(--text)]">{{ book.language === 'Khmer' ? t('bookDetail.khmer') : t('bookDetail.english') }}</dd>
      </div>
      <div>
        <dt class="flex items-center gap-1.5 text-xs leading-relaxed text-[var(--text-muted)]"><Icon name="heroicons:book-open" class="h-4 w-4 shrink-0" />{{ t('bookDetail.format') }}</dt>
        <dd class="mt-1 text-sm font-medium leading-relaxed text-[var(--text)]">{{ t(`bookDetail.formats.${book.format.toLowerCase()}`) }}</dd>
      </div>
      <div>
        <dt class="flex items-center gap-1.5 text-xs leading-relaxed text-[var(--text-muted)]"><Icon name="heroicons:document-text" class="h-4 w-4 shrink-0" />{{ t('bookDetail.pages') }}</dt>
        <dd class="mt-1 text-sm font-medium leading-relaxed text-[var(--text)]">{{ book.pages }}</dd>
      </div>
      <div>
        <dt class="flex items-center gap-1.5 text-xs leading-relaxed text-[var(--text-muted)]"><Icon name="heroicons:calendar-days" class="h-4 w-4 shrink-0" />{{ t('bookDetail.published') }}</dt>
        <dd class="mt-1 text-sm font-medium leading-relaxed text-[var(--text)]">{{ book.published_at ?? book.publishDate }}</dd>
      </div>
      <div class="col-span-2 sm:col-span-3">
        <dt class="flex items-center gap-1.5 text-xs leading-relaxed text-[var(--text-muted)]"><Icon name="heroicons:identification" class="h-4 w-4 shrink-0" />{{ t('bookDetail.isbn') }}</dt>
        <dd class="mt-1 text-sm font-medium leading-relaxed text-[var(--text)]">{{ book.isbn }}</dd>
      </div>
    </dl>

    <div class="mt-5 flex items-center gap-2 text-sm leading-relaxed">
      <span
        class="h-2.5 w-2.5 shrink-0 rounded-full"
        :class="book.inStock ? 'bg-[var(--success)]' : book.preOrder ? 'bg-[var(--gold)]' : 'bg-[var(--error)]'"
      />
      <span :class="book.inStock ? 'text-[var(--success)]' : book.preOrder ? 'text-[var(--gold)]' : 'text-[var(--error)]'">
        {{ stockLabel }}
      </span>
    </div>

    <div id="book-purchase-actions" class="mt-4 flex flex-wrap gap-3">
      <div role="group" class="flex h-12 items-center rounded-full border border-[var(--border)]" :aria-label="t('bookDetail.quantity')">
        <button
          type="button"
          class="grid h-11 w-11 place-items-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)] disabled:opacity-40"
          :aria-label="t('bookDetail.decreaseQuantity')"
          :disabled="quantity <= 1"
          @click="setQuantity(quantity - 1)"
        >
          <Icon name="heroicons:minus" class="h-4 w-4" />
        </button>
        <span class="min-w-8 text-center tabular-nums" aria-live="polite">{{ quantity }}</span>
        <button
          type="button"
          class="grid h-11 w-11 place-items-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)] disabled:opacity-40"
          :aria-label="t('bookDetail.increaseQuantity')"
          :disabled="quantity >= maxQuantity"
          @click="setQuantity(quantity + 1)"
        >
          <Icon name="heroicons:plus" class="h-4 w-4" />
        </button>
      </div>
      <button
        type="button"
        class="h-12 flex-1 rounded-full bg-[var(--primary)] px-5 font-semibold text-white transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)] disabled:cursor-not-allowed disabled:opacity-50"
        :disabled="!book.inStock"
        @click="emit('add', quantity)"
      >
        {{ book.preOrder ? t('bookDetail.preOrder') : t('book.addToCart') }}
      </button>
      <button
        type="button"
        class="h-12 rounded-full border border-[var(--border)] px-5 font-semibold text-[var(--text)] transition hover:border-[var(--gold)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)] disabled:cursor-not-allowed disabled:opacity-50"
        :disabled="!book.inStock"
        @click="emit('buy', quantity)"
      >
        {{ t('bookDetail.buyNow') }}
      </button>
      <button
        type="button"
        class="grid h-12 w-12 place-items-center rounded-full border border-[var(--border)] text-[var(--text)] transition hover:border-[var(--gold)] hover:text-[var(--error)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
        :aria-label="wishlisted ? t('book.removeFromWishlistLabel', { title }) : t('book.addToWishlistLabel', { title })"
        :aria-pressed="wishlisted"
        @click="emit('wishlist')"
      >
        <Icon :name="wishlisted ? 'heroicons:heart-solid' : 'heroicons:heart'" class="h-5 w-5" />
      </button>
    </div>

    <div class="mt-5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
      <div class="flex items-center justify-between gap-3">
        <h2 class="font-semibold text-[var(--text)]">{{ t('bookDetail.deliveryTitle') }}</h2>
        <span class="text-xs leading-relaxed text-[var(--text-muted)]">{{ t('bookDetail.returns') }}</span>
      </div>
      <p class="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">{{ t('bookDetail.deliveryPhnomPenh') }}</p>
      <p class="text-sm leading-relaxed text-[var(--text-muted)]">{{ t('bookDetail.deliveryProvinces') }}</p>
      <div class="mt-3">
        <div class="mb-1 flex justify-between gap-3 text-xs leading-relaxed text-[var(--text-muted)]">
          <span>{{ t('bookDetail.freeShipping', { amount: format(cart.freeShippingThresholdUsd) }) }}</span>
          <span>{{ shippingProgress >= 100 ? t('bookDetail.unlocked') : t('bookDetail.remaining', { amount: format(Math.max(0, cart.freeShippingThresholdUsd - cart.subtotalUsd - book.price_usd * quantity)) }) }}</span>
        </div>
        <div class="h-1.5 overflow-hidden rounded-full bg-[var(--border)]" role="progressbar" :aria-valuenow="Math.round(shippingProgress)" aria-valuemin="0" aria-valuemax="100" :aria-label="t('bookDetail.freeShippingProgress')">
          <div class="h-full rounded-full bg-[var(--gold)] transition-[width] motion-reduce:transition-none" :style="{ width: `${shippingProgress}%` }" />
        </div>
      </div>
      <div class="mt-4 flex flex-wrap items-center gap-2 text-xs font-semibold text-[var(--text-muted)]" :aria-label="t('bookDetail.securePayment')">
        <span v-for="method in paymentMethods" :key="method" class="rounded-md border border-[var(--border)] px-2.5 py-1.5">{{ method }}</span>
      </div>
    </div>

    <div class="mt-5 flex flex-wrap items-center gap-4">
      <span class="text-sm font-semibold text-[var(--text)]">{{ t('bookDetail.share') }}</span>
      <a
        :href="`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`"
        target="_blank"
        rel="noopener noreferrer"
        class="rounded-sm text-sm text-[var(--text-muted)] underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
        :aria-label="t('bookDetail.shareOn', { service: t('bookDetail.facebook') })"
      >{{ t('bookDetail.facebook') }}</a>
      <a
        :href="`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}`"
        target="_blank"
        rel="noopener noreferrer"
        class="rounded-sm text-sm text-[var(--text-muted)] underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
        :aria-label="t('bookDetail.shareOn', { service: t('bookDetail.telegram') })"
      >{{ t('bookDetail.telegram') }}</a>
      <button
        type="button"
        class="rounded-sm text-sm text-[var(--text-muted)] underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
        @click="copyLink"
      >
        {{ t('bookDetail.copyLink') }}
      </button>
    </div>
    <p v-if="toast" class="mt-3 text-sm leading-relaxed" :class="copyFailed ? 'text-[var(--error)]' : 'text-[var(--success)]'" role="status">
      {{ toast }}
      <button type="button" class="ml-2 underline" @click="clearToast">{{ t('common.close') }}</button>
    </p>
  </section>
</template>
