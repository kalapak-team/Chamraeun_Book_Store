<script setup lang="ts">
import { mockBooks } from '~/lib/mock/books'
import AppButton from '~/components/ui/AppButton.vue'
import BookCard from '~/components/books/BookCard.vue'
import RatingStars from '~/components/ui/RatingStars.vue'
import SectionHeader from '~/components/ui/SectionHeader.vue'
import QuickViewModal from '~/components/books/QuickViewModal.vue'
import CategoryCard from '~/components/books/CategoryCard.vue'
import ScrollCarousel from '~/components/ui/ScrollCarousel.vue'
import { mockCategories } from '~/lib/mock/categories'

const { t } = useI18n()
useHead({
  title: `${t('app.name')} | Khmer and International Books`,
  meta: [
    { name: 'description', content: t('app.foundationDescription') },
    { property: 'og:title', content: t('app.name') },
    { property: 'og:description', content: t('app.foundationDescription') },
    { property: 'og:type', content: 'website' },
  ],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'Chamraeun Book Store',
        url: 'https://chamraeunbookstore.example',
        inLanguage: ['en', 'km'],
      }),
    },
  ],
})

const locale = useLocale()
const toast = ref('')
const quickBook = ref<(typeof mockBooks)[number] | null>(null)
const showBackToTop = ref(false)
const categorySectionInView = ref(false)
const newsletterEmail = ref('')
const newsletterSuccess = ref(false)
const countdown = ref({ days: 4, hours: 18, minutes: 32 })
const promoVisible = ref(true)

const categories = [...mockCategories].sort((first, second) => first.sort_order - second.sort_order)
const categoriesLoading = ref(false)

const reviews = [
  {
    quoteKey: 'reviewQuote1',
    name: 'Sreypov L.',
    roleKey: 'verified',
    location: 'ភ្នំពេញ',
    initials: 'SL',
    book: 'The River of Stories',
  },
  {
    quoteKey: 'reviewQuote2',
    name: 'David H.',
    roleKey: 'reader',
    location: 'កំពត',
    initials: 'DH',
    book: 'A Garden at Dawn',
  },
  {
    quoteKey: 'reviewQuote3',
    name: 'Kosal M.',
    roleKey: 'verified',
    location: 'សៀមរាប',
    initials: 'KM',
    book: 'Little Phnom Penh',
  },
]

const addToCart = (book: (typeof mockBooks)[number], quantity = 1) => {
  const cart = useCartStore()
  const result = cart.add(book, quantity)
  const { t } = useI18n()
  toast.value = result === 'maximum'
    ? t('cart.maximum')
    : result === 'outOfStock'
      ? t('book.outOfStock')
      : t('book.addedToCart')
  window.setTimeout(() => {
    toast.value = ''
  }, 3000)
}

const addToWishlist = (book: (typeof mockBooks)[number]) => {
  const wishlist = useWishlistStore()
  wishlist.toggle(book)
  toast.value = useI18n().t('book.saved')
  window.setTimeout(() => {
    toast.value = ''
  }, 3000)
}

const subscribe = () => {
  if (!newsletterEmail.value) return
  newsletterSuccess.value = true
  newsletterEmail.value = ''
}

const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' })

onMounted(() => {
  let categorySectionObserver: IntersectionObserver | undefined
  const onScroll = () => {
    showBackToTop.value = window.scrollY > 400
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  onScroll()
  const categorySection = document.getElementById('home-categories')
  if (categorySection && 'IntersectionObserver' in window) {
    categorySectionObserver = new IntersectionObserver(([entry]) => {
      categorySectionInView.value = entry?.isIntersecting ?? false
    })
    categorySectionObserver.observe(categorySection)
  }
  onBeforeUnmount(() => {
    window.removeEventListener('scroll', onScroll)
    categorySectionObserver?.disconnect()
  })
  const config = useRuntimeConfig()
  const promoEnd = new Date(String(config.public.promoEndDate))
  if (!Number.isNaN(promoEnd.getTime()) && promoEnd.getTime() <= Date.now()) {
    promoVisible.value = false
  }
  const timer = window.setInterval(() => {
    if (countdown.value.minutes > 0) countdown.value.minutes -= 1
    else if (countdown.value.hours > 0) {
      countdown.value.hours -= 1
      countdown.value.minutes = 59
    } else if (countdown.value.days > 0) {
      countdown.value.days -= 1
      countdown.value.hours = 23
      countdown.value.minutes = 59
    }
  }, 60000)
  onBeforeUnmount(() => window.clearInterval(timer))
})
</script>

<template>
  <div>
    <section class="overflow-hidden border-b border-[var(--border)]">
      <div
        class="mx-auto grid min-h-[560px] max-w-[1280px] items-center gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.05fr_.95fr] lg:px-8 lg:py-20"
      >
        <div class="relative z-10 max-w-2xl">
          <p
            class="mb-5 flex items-center gap-3 text-xs font-bold uppercase tracking-[0.24em] text-[var(--gold)]"
          >
            <span class="h-px w-9 bg-[var(--gold)]" />{{ t('home.eyebrow') }}
          </p>
          <h1 class="max-w-xl font-serif text-5xl leading-[1.05] sm:text-6xl lg:text-7xl">
            {{ t('home.heroTitle') }}
          </h1>
          <p class="mt-6 max-w-lg text-base leading-7 text-[var(--text-muted)] sm:text-lg">
            {{ t('home.heroText') }}
          </p>
          <div class="mt-8 flex flex-wrap gap-3">
            <AppButton
              >{{ t('home.shopNow') }} <Icon name="heroicons:arrow-right" class="h-4 w-4"
            /></AppButton>
            <AppButton variant="secondary">{{ t('home.browse') }}</AppButton>
          </div>
          <div class="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold text-[var(--text-muted)]">
            <span>{{ t('home.statsBooks') }}</span>
            <span>{{ t('home.statsAuthors') }}</span>
            <span>{{ t('home.statsDelivery') }}</span>
          </div>
        </div>
        <div class="mx-auto w-full max-w-[600px]">
          <div class="h-[330px] w-full md:h-[300px] xl:h-[500px]">
            <img
              src="/images/banner.png"
              :alt="t('home.heroImageAlt')"
              width="1344"
              height="756"
              fetchpriority="high"
              class="h-full w-full object-cover object-[20%_center]"
            />
          </div>
        </div>
      </div>
    </section>

    <section id="home-categories" class="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8">
      <SectionHeader
        :title="t('home.categoriesTitle')"
        :eyebrow="t('home.categoriesText')"
        :eyebrow-normal="locale === 'km'"
        :view-all-label="t('categoriesPage.viewAllCategories')"
        view-all-to="/categories"
      />
      <ScrollCarousel
        v-if="categoriesLoading || categories.length"
        :label="t('categoriesPage.carouselLabel')"
        :previous-label="t('categoriesPage.carouselPrevious')"
        :next-label="t('categoriesPage.carouselNext')"
        :progress-label="t('categoriesPage.carouselProgress')"
      >
        <template v-if="categoriesLoading">
          <div
            v-for="index in 6"
            :key="`category-skeleton-${index}`"
            class="scroll-carousel__slide h-[204px] animate-pulse rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5"
            role="status"
            :aria-label="t('categoriesPage.loading')"
          >
            <span class="block h-14 w-14 rounded-full bg-[var(--cream)]" aria-hidden="true" />
            <span class="mt-7 block h-4 w-3/4 rounded bg-[var(--cream)]" aria-hidden="true" />
            <span class="mt-2 block h-3 w-1/2 rounded bg-[var(--cream)]" aria-hidden="true" />
          </div>
        </template>
        <template v-else>
          <CategoryCard v-for="category in categories" :key="category.slug" :category="category" />
        </template>
      </ScrollCarousel>
      <UiEmptyState
        v-else
        :title="t('categoriesPage.viewAllCategories')"
        :description="t('categoriesPage.noCategories')"
      />
    </section>

    <section class="border-y border-[var(--border)] bg-[var(--surface)]">
      <div class="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeader
          :title="t('home.newArrivals')"
          :view-all-label="t('home.viewAll')"
          view-all-to="/books"
        />
        <div
          class="-mx-4 flex gap-5 overflow-x-auto px-4 pb-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:px-0 md:grid-cols-4"
        >
          <BookCard
            v-for="book in mockBooks.filter((item) => item.badge === 'New').slice(0, 4)"
            :key="book.id"
            :book="book"
            class="w-[70vw] shrink-0 sm:w-auto"
            @add="addToCart"
            @wishlist="addToWishlist"
            @quick-view="quickBook = $event"
          />
        </div>
      </div>
    </section>

    <section class="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8">
      <SectionHeader
        :title="t('home.bestsellers')"
        :view-all-label="t('home.viewAll')"
        view-all-to="/books"
      />
      <div class="grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
        <BookCard
          v-for="book in mockBooks.filter((item) => item.isBestseller)"
          :key="book.id"
          :book="book"
          @add="addToCart"
          @wishlist="addToWishlist"
          @quick-view="quickBook = $event"
        />
      </div>
    </section>

    <section class="mx-auto max-w-[1280px] px-4 pb-16 sm:px-6 lg:px-8">
      <SectionHeader :title="t('home.staffPicks')" :view-all-label="t('home.viewAll')" view-all-to="/books" />
      <div class="-mx-4 flex gap-5 overflow-x-auto px-4 pb-4 sm:mx-0 sm:grid sm:px-0 md:grid-cols-4">
        <BookCard
          v-for="book in mockBooks.filter((item) => item.isStaffPick)"
          :key="`staff-${book.id}`"
          :book="book"
          class="w-[70vw] shrink-0 sm:w-auto"
          @add="addToCart"
          @wishlist="addToWishlist"
          @quick-view="quickBook = $event"
        />
      </div>
    </section>

    <section v-if="promoVisible" class="px-4 pb-16 sm:px-6 lg:px-8">
      <div
        class="mx-auto grid max-w-[1280px] overflow-hidden rounded-2xl bg-[#6a4935] text-white md:grid-cols-[1fr_auto]"
      >
        <div class="px-6 py-10 sm:px-10 lg:px-14 lg:py-14">
          <p class="text-xs font-bold uppercase tracking-[0.24em] text-[#e6c96b]">
            {{ t('home.saleEyebrow') }}
          </p>
          <h2 class="mt-3 max-w-xl font-serif text-4xl sm:text-5xl">{{ t('home.saleTitle') }}</h2>
          <p class="mt-4 max-w-lg text-sm leading-7 text-white/75">{{ t('home.saleText') }}</p>
          <button type="button" class="mt-7 h-11 rounded-full bg-white px-5 text-sm font-bold text-[#5a3a22]">
            {{ t('home.saleCta') }}
          </button>
        </div>
        <div
          class="flex items-center justify-center gap-3 border-t border-white/15 px-6 py-8 md:border-l md:border-t-0 md:px-10"
        >
          <div
            v-for="unit in [
              { label: t('home.days'), value: countdown.days },
              { label: t('home.hours'), value: countdown.hours },
              { label: t('home.minutes'), value: countdown.minutes },
            ]"
            :key="unit.label"
            class="grid h-20 w-16 place-items-center rounded-lg bg-white/10 text-center sm:h-24 sm:w-20"
          >
            <div>
              <strong class="block font-serif text-2xl sm:text-3xl">{{
                String(unit.value).padStart(2, '0')
              }}</strong><span class="text-[13px] uppercase text-white/65">{{ unit.label }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="border-y border-[var(--border)] bg-[var(--surface)]">
      <div
        class="mx-auto grid max-w-[1280px] items-center gap-10 px-4 py-16 sm:px-6 md:grid-cols-[.8fr_1.2fr] lg:px-8"
      >
        <div
          class="relative h-72 overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#40584a,#1d3327)] p-8 text-white"
        >
          <span class="text-xs uppercase text-[#eadca8]">{{ t('home.authorSpotlight') }}</span>
          <div
            class="absolute bottom-[-20px] right-[-10px] h-52 w-52 rounded-full border-[18px] border-[#eadca8]/20"
          />
          <p class="mt-12 max-w-xs font-serif text-3xl">Sophea Vann</p>
          <p class="mt-3 max-w-sm text-sm text-white/70">{{ t('home.authorRoles') }}</p>
        </div>
        <div>
          <p class="text-xs font-bold uppercase tracking-[0.2em] text-[var(--gold)]">
            {{ t('home.khmerTitle') }}
          </p>
          <h2 class="mt-3 max-w-xl font-serif text-4xl">{{ t('home.khmerTitle') }}</h2>
          <p class="mt-5 max-w-xl leading-7 text-[var(--text-muted)]">{{ t('home.khmerText') }}</p>
          <button
            type="button"
            class="mt-7 flex h-11 items-center gap-2 rounded-full border border-[var(--border)] px-5 text-sm font-bold hover:border-[var(--gold)]"
          >
            {{ t('home.meetAuthors') }} <Icon name="heroicons:arrow-right" class="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>

    <section class="border-b border-[var(--border)]">
      <div class="mx-auto grid max-w-[1280px] grid-cols-2 px-4 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div
          v-for="(item, index) in [
            { icon: 'truck', title: t('trust.delivery'), text: t('trust.deliveryText') },
            { icon: 'shield-check', title: t('trust.payment'), text: t('trust.paymentText') },
            { icon: 'arrow-path', title: t('trust.returns'), text: t('trust.returnsText') },
            { icon: 'book-open', title: t('trust.original'), text: t('trust.originalText') },
          ]"
          :key="item.title"
          class="flex gap-3 border-[var(--border)] px-2 py-8 sm:px-5"
          :class="{ 'border-r': index % 2 === 0 && index < 3, 'lg:border-r': index < 3 }"
        >
          <Icon :name="`heroicons:${item.icon}`" class="h-6 w-6 shrink-0 text-[var(--gold)]" />
          <div>
            <h3 class="text-sm font-bold">{{ item.title }}</h3>
            <p class="mt-1 text-xs text-[var(--text-muted)]">{{ item.text }}</p>
          </div>
        </div>
      </div>
    </section>

    <section class="mx-auto max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8">
      <h2 class="mb-8 text-center font-serif text-3xl sm:text-4xl">{{ t('home.reviewsTitle') }}</h2>
      <div
        class="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-3 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0"
      >
        <blockquote
          v-for="review in reviews"
          :key="review.name"
          class="min-w-[82vw] snap-center rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 md:min-w-0"
        >
          <div class="flex items-center gap-3">
            <span
              class="grid h-11 w-11 place-items-center rounded-full bg-[var(--primary)] font-serif text-sm text-white"
              >{{ review.initials }}</span
            >
            <div>
              <p class="text-sm font-bold">{{ review.name }}</p>
              <p class="text-xs text-[var(--text-muted)]">
                {{ t(`home.${review.location === 'ភ្នំពេញ' ? 'phnomPenh' : 'province'}`) }} ·
                {{ t(`home.${review.roleKey}`) }}
              </p>
            </div>
          </div>
          <RatingStars :rating="5" />
          <p class="mt-5 leading-7 text-[var(--text-muted)]">“{{ t(`home.${review.quoteKey}`) }}”</p>
          <footer class="mt-5 text-sm font-bold">
            {{ t('home.reviewed') }}:
            <span class="font-normal text-[var(--text-muted)]">{{ review.book }}</span>
          </footer>
        </blockquote>
      </div>
    </section>

    <section class="px-4 pb-16 sm:px-6 lg:px-8">
      <div
        class="mx-auto max-w-[1280px] rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-6 py-10 text-center sm:px-10"
      >
        <h2 class="font-serif text-3xl sm:text-4xl">{{ t('home.newsletterTitle') }}</h2>
        <p class="mx-auto mt-3 max-w-xl text-sm leading-7 text-[var(--text-muted)]">
          {{ t('home.newsletterText') }}
        </p>
        <p v-if="newsletterSuccess" role="status" class="mt-6 text-sm font-bold text-[var(--success)]">
          {{ t('home.newsletterSuccess') }}
        </p>
        <form v-else class="mx-auto mt-6 flex max-w-lg gap-2" @submit.prevent="subscribe">
          <label class="sr-only" for="home-newsletter">{{ t('home.newsletterPlaceholder') }}</label>
          <input
            id="home-newsletter"
            v-model="newsletterEmail"
            type="email"
            required
            class="h-12 min-w-0 flex-1 rounded-full border border-[var(--border)] bg-[var(--surface-raised)] px-5 text-sm outline-none focus:border-[var(--gold)]"
            :placeholder="t('home.newsletterPlaceholder')"
          />
          <AppButton>{{ t('home.newsletterButton') }}</AppButton>
        </form>
      </div>
    </section>

    <QuickViewModal
      :book="quickBook"
      @close="quickBook = null"
      @add="(book, quantity) => addToCart(book, quantity)"
      @wishlist="addToWishlist"
    />

    <button
      v-if="showBackToTop && !categorySectionInView"
      type="button"
      class="fixed bottom-[calc(8px_+_env(safe-area-inset-bottom))] right-2 z-50 grid h-10 w-10 place-items-center rounded-full border border-[var(--border)] bg-[var(--surface-raised)] shadow-xl md:bottom-6 md:right-6 md:h-11 md:w-11"
      :aria-label="t('common.backToTop')"
      @click="scrollToTop"
    >
      <Icon name="heroicons:arrow-up" class="h-5 w-5" />
    </button>

    <Transition name="toast">
      <div
        v-if="toast"
        role="status"
        class="fixed bottom-5 right-5 z-50 max-w-[calc(100vw-2.5rem)] rounded-lg bg-[var(--ink-950)] px-5 py-4 text-sm text-white shadow-xl"
      >
        {{ toast }}
      </div>
    </Transition>
  </div>
</template>
