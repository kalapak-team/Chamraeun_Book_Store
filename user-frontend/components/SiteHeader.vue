<script setup lang="ts">
import { mockBooks } from '~/lib/mock/books'
import UiDrawer from '~/components/ui/UiDrawer.vue'

const { locale, setLocale, t } = useI18n()
const localePreference = useCookie<'en' | 'km'>('chamraeun-locale', {
  default: () => 'en',
  sameSite: 'lax',
})
const i18nRedirected = useCookie<'en' | 'km'>('i18n_redirected', {
  default: () => 'en',
  sameSite: 'lax',
})
const cart = useCartStore()
const wishlist = useWishlistStore()
const ui = useUiStore()
const money = useMoney()
const router = useRouter()

const mobileOpen = ref(false)
const megaOpen = ref(false)
const query = ref('')
const dark = ref(false)
const scrolled = ref(false)
const searchInput = ref<HTMLInputElement | null>(null)
const activeSuggestion = ref(-1)

const categories = [
  { slug: 'khmer-literature', label: 'header.category.khmerLiterature', icon: 'heroicons:book-open' },
  { slug: 'fiction', label: 'header.category.fiction', icon: 'heroicons:swatch' },
  { slug: 'children', label: 'header.category.children', icon: 'heroicons:face-smile' },
  { slug: 'education', label: 'header.category.education', icon: 'heroicons:academic-cap' },
  { slug: 'self-help', label: 'header.category.selfHelp', icon: 'heroicons:sparkles' },
  { slug: 'business', label: 'header.category.business', icon: 'heroicons:briefcase' },
] as const

const suggestions = computed(() => {
  const normalized = query.value.trim().toLowerCase()
  if (!normalized) return []
  return mockBooks.filter((book) =>
    `${book.title_en} ${book.title_km} ${book.author_en} ${book.author_km} ${book.isbn}`
      .toLowerCase()
      .includes(normalized),
  ).slice(0, 5)
})

const toggleDark = () => {
  dark.value = !dark.value
  document.documentElement.classList.toggle('dark', dark.value)
  localStorage.setItem('chamraeun-theme', dark.value ? 'dark' : 'light')
}

const toggleLanguage = () => {
  const nextLocale = locale.value === 'en' ? 'km' : 'en'
  localePreference.value = nextLocale
  i18nRedirected.value = nextLocale
  setLocale(nextLocale)
}
const toggleCurrency = () => ui.setCurrency(ui.currency === 'USD' ? 'KHR' : 'USD')
const shortLanguageLabel = computed(() =>
  locale.value === 'en' ? t('language.shortEnglish') : t('language.shortKhmer'),
)

const submitSearch = () => {
  const search = query.value.trim()
  if (search) router.push({ path: '/search', query: { q: search } })
}

useHead(() => ({
  htmlAttrs: { lang: locale.value },
}))

watch(locale, (value) => {
  if (import.meta.client) document.documentElement.setAttribute('lang', value)
}, { immediate: true })

onMounted(() => {
  if (localePreference.value && localePreference.value !== locale.value) {
    i18nRedirected.value = localePreference.value
    setLocale(localePreference.value)
  }
  dark.value = localStorage.getItem('chamraeun-theme') === 'dark'
  document.documentElement.classList.toggle('dark', dark.value)
  const onScroll = () => { scrolled.value = window.scrollY > 48 }
  const onKeydown = (event: KeyboardEvent) => {
    if (event.key === '/' && !(document.activeElement instanceof HTMLInputElement)) {
      event.preventDefault()
      searchInput.value?.focus()
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('keydown', onKeydown)
  onBeforeUnmount(() => {
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('keydown', onKeydown)
  })
})
</script>

<template>
  <div>
    <div class="bg-[var(--primary)] px-4 py-2 text-center text-xs font-medium text-white">
      {{ t('header.announcement') }}
    </div>
    <header class="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur">
      <div class="mx-auto flex max-w-[1280px] items-center gap-2 px-4 sm:px-6 lg:px-8"
        :class="scrolled ? 'min-h-16' : 'min-h-20'">
        <button type="button" class="grid h-10 w-10 shrink-0 place-items-center lg:hidden"
          :aria-label="t('header.menu')" @click="mobileOpen = true">
          <Icon name="heroicons:bars-3" class="h-6 w-6" />
        </button>
        <NuxtLink to="/" class="min-w-0 shrink-0">
          <span class="block max-w-[140px] truncate font-serif text-lg leading-5 sm:max-w-none sm:text-xl">
            <span class="sm:hidden">{{ t('app.shortName') }}</span>
            <span class="hidden sm:inline">{{ t('app.name') }}</span>
          </span>
          <span class="hidden text-[9px] tracking-[0.28em] text-[var(--gold)] sm:block">
            {{ t('header.brandLine') }}
          </span>
        </NuxtLink>

        <nav class="relative hidden lg:block" @mouseenter="megaOpen = true" @mouseleave="megaOpen = false">
          <button type="button" class="flex min-h-11 items-center gap-2 px-3 text-sm font-semibold"
            :aria-expanded="megaOpen" @click="megaOpen = !megaOpen">
            {{ t('header.categories') }}
            <Icon name="heroicons:chevron-down" class="h-4 w-4" />
          </button>
          <div v-if="megaOpen"
            class="absolute left-0 top-full grid w-[520px] grid-cols-2 gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-4 shadow-2xl">
            <NuxtLink v-for="category in categories" :key="category.slug"
              :to="`/categories/${category.slug}`" class="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold hover:bg-[var(--cream)]"
              @click="megaOpen = false">
              <Icon :name="category.icon" class="h-5 w-5 text-[var(--gold)]" />
              {{ t(category.label) }}
            </NuxtLink>
          </div>
        </nav>

        <form class="relative ml-auto hidden w-full max-w-xl md:block" role="search" @submit.prevent="submitSearch">
          <label class="sr-only" for="store-search">{{ t('header.search') }}</label>
          <div class="flex h-11 items-center rounded-full border border-[var(--border)] bg-[var(--surface-raised)] px-4 focus-within:border-[var(--gold)] focus-within:ring-2 focus-within:ring-[var(--gold)]/20">
            <Icon name="heroicons:magnifying-glass" class="h-5 w-5 text-[var(--text-muted)]" />
            <input id="store-search" ref="searchInput" v-model="query" type="search"
              class="min-w-0 flex-1 bg-transparent px-3 text-sm outline-none"
              :placeholder="t('header.searchPlaceholder')" :aria-activedescendant="activeSuggestion >= 0 ? `suggestion-${activeSuggestion}` : undefined"
              @keydown.down.prevent="activeSuggestion = Math.min(activeSuggestion + 1, suggestions.length - 1)"
              @keydown.up.prevent="activeSuggestion = Math.max(activeSuggestion - 1, -1)"
              @keydown.enter.prevent="activeSuggestion >= 0 ? router.push(`/books/${suggestions[activeSuggestion]?.slug}`) : submitSearch()" />
          </div>
          <div v-if="suggestions.length"
            class="absolute left-0 right-0 top-[calc(100%+8px)] rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] p-2 shadow-xl">
            <NuxtLink v-for="(book, index) in suggestions" :id="`suggestion-${index}`" :key="book.id"
              :to="`/books/${book.slug}`" class="flex items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-[var(--cream)]"
              :class="{ 'bg-[var(--cream)]': activeSuggestion === index }" @click="query = ''">
              <img :src="book.coverUrl ?? ''" :alt="''" width="32" height="48" class="h-12 w-8 rounded object-cover" />
              <span>
                {{ locale === 'km' ? book.title_km : book.title_en }}
                <span class="block text-xs text-[var(--text-muted)]">{{ locale === 'km' ? book.author_km : book.author_en }}</span>
              </span>
            </NuxtLink>
          </div>
        </form>

        <div class="ml-auto flex shrink-0 items-center gap-1 md:ml-0">
          <button type="button" class="flex h-10 items-center rounded-full px-2 text-xs font-bold"
            :aria-label="t('language.switchTo')" @click="toggleLanguage">
            <span class="sm:hidden">{{ shortLanguageLabel }}</span>
            <span class="hidden sm:inline">{{ t('language.switchDisplay') }}</span>
          </button>
          <button type="button" class="flex h-10 items-center rounded-full px-1 text-xs font-bold"
            :aria-label="t('currency.switchTo')" @click="toggleCurrency">
            {{ ui.currency }}
          </button>
          <button type="button" class="grid h-10 w-10 place-items-center rounded-full hover:bg-[var(--cream)]"
            :aria-label="dark ? t('common.lightMode') : t('common.darkMode')" @click="toggleDark">
            <Icon :name="dark ? 'heroicons:sun' : 'heroicons:moon'" class="h-5 w-5" />
          </button>
          <NuxtLink to="/wishlist" class="relative hidden h-10 w-10 place-items-center rounded-full hover:bg-[var(--cream)] md:grid"
            :aria-label="t('account.wishlist')">
            <Icon name="heroicons:heart" class="h-5 w-5" />
            <span v-if="wishlist.count" class="absolute right-0 top-0 grid h-5 min-w-5 place-items-center rounded-full bg-[var(--gold)] px-1 text-[10px] text-[#1c1a17]">{{ wishlist.count }}</span>
          </NuxtLink>
          <NuxtLink to="/account" class="hidden h-10 w-10 place-items-center rounded-full hover:bg-[var(--cream)] md:grid"
            :aria-label="t('account.profile')">
            <Icon name="heroicons:user-circle" class="h-5 w-5" />
          </NuxtLink>
          <button type="button" class="relative grid h-10 w-10 place-items-center rounded-full hover:bg-[var(--cream)]"
            :aria-label="t('header.cart')" @click="cart.open = true">
            <Icon name="heroicons:shopping-bag" class="h-5 w-5" />
            <span class="absolute right-0 top-0 grid h-5 min-w-5 place-items-center rounded-full bg-[var(--gold)] px-1 text-[10px] font-bold text-[#1c1a17]">
              {{ cart.count }}
            </span>
          </button>
        </div>
      </div>
    </header>

    <UiDrawer :open="mobileOpen" :title="t('header.menu')" side="left" @close="mobileOpen = false">
      <nav class="grid gap-1">
        <NuxtLink v-for="category in categories" :key="category.slug" :to="`/categories/${category.slug}`"
          class="rounded-lg px-3 py-3 text-sm font-medium hover:bg-[var(--cream)]" @click="mobileOpen = false">
          {{ t(category.label) }}
        </NuxtLink>
      </nav>
    </UiDrawer>

    <UiDrawer :open="cart.open" :title="t('cart.title')" side="right" @close="cart.open = false">
      <div v-if="cart.items.length" class="grid gap-4">
        <p class="text-sm text-[var(--text-muted)]">{{ cart.count }} {{ t('cart.items') }}</p>
        <div v-for="item in cart.items" :key="item.book.id" class="grid grid-cols-[64px_1fr] gap-3 border-b border-[var(--border)] pb-4">
          <img :src="item.book.coverUrl ?? ''" :alt="locale === 'km' ? item.book.title_km : item.book.title_en"
            width="64" height="96" class="h-24 w-16 rounded object-cover" />
          <div class="min-w-0">
            <NuxtLink :to="`/books/${item.book.slug}`" class="line-clamp-2 font-serif text-sm" @click="cart.open = false">
              {{ locale === 'km' ? item.book.title_km : item.book.title_en }}
            </NuxtLink>
            <p class="mt-1 text-xs text-[var(--text-muted)]">{{ locale === 'km' ? item.book.author_km : item.book.author_en }}</p>
            <p class="mt-2 text-sm font-bold">{{ money.format(item.book.price_usd * item.quantity) }}</p>
            <div class="mt-2 flex items-center gap-2">
              <button type="button" class="grid h-8 w-8 place-items-center rounded border border-[var(--border)]"
                :aria-label="t('cart.quantity')" @click="cart.setQuantity(item.book.id, item.quantity - 1)">−</button>
              <span class="min-w-6 text-center text-sm">{{ item.quantity }}</span>
              <button type="button" class="grid h-8 w-8 place-items-center rounded border border-[var(--border)]"
                :aria-label="t('cart.quantity')" @click="cart.setQuantity(item.book.id, item.quantity + 1)">+</button>
              <button type="button" class="ml-auto text-xs text-[var(--error)]" @click="cart.remove(item.book.id)">
                {{ t('cart.remove') }}
              </button>
            </div>
          </div>
        </div>
        <div>
          <div class="h-2 overflow-hidden rounded-full bg-[var(--cream)]">
            <div class="h-full rounded-full bg-[var(--gold)]"
              :style="{ width: `${Math.min(100, (cart.subtotalUsd / 25) * 100)}%` }" />
          </div>
          <p class="mt-2 text-xs text-[var(--text-muted)]">
            {{ cart.freeShippingRemainingUsd > 0
              ? t('cart.freeShipping', { amount: money.usd(cart.freeShippingRemainingUsd) })
              : t('cart.freeShippingReached') }}
          </p>
        </div>
        <label class="sr-only" for="drawer-coupon">{{ t('cart.coupon') }}</label>
        <div class="flex gap-2">
          <input id="drawer-coupon" type="text" :placeholder="t('cart.coupon')"
            class="h-11 min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm" />
          <button type="button" class="h-11 rounded-lg border border-[var(--border)] px-4 text-sm font-bold">
            {{ t('cart.apply') }}
          </button>
        </div>
        <div class="flex items-end justify-between">
          <span class="text-sm">{{ t('cart.subtotal') }}</span>
          <div class="text-right">
            <strong class="block">{{ money.format(cart.subtotalUsd) }}</strong>
            <span class="text-xs text-[var(--text-muted)]">{{ money.currency.value === 'USD' ? money.khr(cart.subtotalUsd) : money.usd(cart.subtotalUsd) }}</span>
          </div>
        </div>
        <NuxtLink to="/cart" class="flex h-11 items-center justify-center rounded-full border border-[var(--primary)] text-sm font-bold"
          @click="cart.open = false">{{ t('cart.viewCart') }}</NuxtLink>
        <NuxtLink to="/checkout" class="flex h-11 items-center justify-center rounded-full bg-[var(--primary)] text-sm font-bold text-white"
          @click="cart.open = false">{{ t('cart.checkout') }}</NuxtLink>
      </div>
      <div v-else class="grid place-items-center py-16 text-center">
        <Icon name="heroicons:shopping-bag" class="h-12 w-12 text-[var(--text-muted)]" />
        <p class="mt-4 font-serif text-lg">{{ t('cart.empty') }}</p>
        <NuxtLink to="/books" class="mt-5 rounded-full bg-[var(--primary)] px-5 py-3 text-sm font-bold text-white"
          @click="cart.open = false">{{ t('cart.browse') }}</NuxtLink>
      </div>
    </UiDrawer>

    <nav class="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t border-[var(--border)] bg-[var(--surface)] px-2 py-2 pb-[calc(.5rem+env(safe-area-inset-bottom))] md:hidden"
      :aria-label="t('header.menu')">
      <NuxtLink to="/" class="grid place-items-center gap-1 text-[10px]"><Icon name="heroicons:home" class="h-5 w-5" />{{ t('header.home') }}</NuxtLink>
      <NuxtLink to="/categories" class="grid place-items-center gap-1 text-[10px]"><Icon name="heroicons:squares-2x2" class="h-5 w-5" />{{ t('header.categories') }}</NuxtLink>
      <NuxtLink to="/search" class="grid place-items-center gap-1 text-[10px]"><Icon name="heroicons:magnifying-glass" class="h-5 w-5" />{{ t('header.search') }}</NuxtLink>
      <button type="button" class="grid place-items-center gap-1 text-[10px]" @click="cart.open = true"><Icon name="heroicons:shopping-bag" class="h-5 w-5" />{{ t('header.cart') }}</button>
      <NuxtLink to="/account" class="grid place-items-center gap-1 text-[10px]"><Icon name="heroicons:user-circle" class="h-5 w-5" />{{ t('header.account') }}</NuxtLink>
    </nav>
  </div>
</template>
