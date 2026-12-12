<script setup lang="ts">
import { mockBooks } from '~/lib/mock/books'
import UiDrawer from '~/components/ui/UiDrawer.vue'

const { locale, setLocale, t } = useI18n()
const mobileOpen = ref(false)
const query = ref('')
const dark = ref(false)
const cartCount = ref(2)
const megaOpen = ref(false)
const cartOpen = ref(false)
const scrolled = ref(false)
const searchInput = ref<HTMLInputElement | null>(null)
const activeSuggestion = ref(-1)
const categoryItems = [
  { slug: 'khmer-literature', en: 'Khmer Literature', km: 'អក្សរសាស្ត្រខ្មែរ' },
  { slug: 'fiction', en: 'Fiction', km: 'ប្រលោមលោក' },
  { slug: 'children', en: 'Children', km: 'កុមារ' },
  { slug: 'education', en: 'Education', km: 'ការអប់រំ' },
  { slug: 'self-help', en: 'Self-help', km: 'អភិវឌ្ឍខ្លួន' },
  { slug: 'business', en: 'Business', km: 'ពាណិជ្ជកម្ម' },
]
const suggestions = computed(() => {
  const normalized = query.value.trim().toLowerCase()
  if (!normalized) return []
  return mockBooks
    .filter((book) =>
      `${book.title_en} ${book.title_km} ${book.author_en} ${book.author_km}`
        .toLowerCase()
        .includes(normalized),
    )
    .slice(0, 5)
})

const toggleDark = () => {
  dark.value = !dark.value
  document.documentElement.classList.toggle('dark', dark.value)
  localStorage.setItem('chamraeun-theme', dark.value ? 'dark' : 'light')
}

onMounted(() => {
  dark.value = localStorage.getItem('chamraeun-theme') === 'dark'
  document.documentElement.classList.toggle('dark', dark.value)
  const onScroll = () => {
    scrolled.value = window.scrollY > 48
  }
  const onKeydown = (event: KeyboardEvent) => {
    if (event.key === '/' && document.activeElement?.tagName !== 'INPUT') {
      event.preventDefault()
      searchInput.value?.focus()
    }
    if (event.key === 'ArrowDown' && suggestions.value.length)
      activeSuggestion.value = Math.min(activeSuggestion.value + 1, suggestions.value.length - 1)
    if (event.key === 'ArrowUp' && suggestions.value.length)
      activeSuggestion.value = Math.max(activeSuggestion.value - 1, -1)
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
      <div
        class="mx-auto flex max-w-[1280px] items-center gap-3 px-4 transition-[min-height] sm:px-6 lg:px-8"
        :class="scrolled ? 'min-h-16' : 'min-h-20'"
      >
        <button
          type="button"
          class="grid h-10 w-10 shrink-0 place-items-center lg:hidden"
          aria-label="Open menu"
          @click="mobileOpen = true"
        >
          <Icon name="heroicons:bars-3" class="h-6 w-6" />
        </button>
        <NuxtLink to="/" class="min-w-0 shrink-0">
          <span class="block font-serif text-lg leading-5 sm:text-xl">{{ t('app.name') }}</span>
          <span class="hidden text-[9px] uppercase tracking-[0.28em] text-[var(--gold)] sm:block">{{
            t('header.brandLine')
          }}</span>
        </NuxtLink>

        <nav class="relative hidden lg:block" @mouseenter="megaOpen = true" @mouseleave="megaOpen = false">
          <button
            type="button"
            class="flex min-h-11 items-center gap-2 px-3 text-sm font-semibold"
            :aria-expanded="megaOpen"
            @click="megaOpen = !megaOpen"
          >
            {{ t('header.categories') }}
            <Icon name="heroicons:chevron-down" class="h-4 w-4" />
          </button>
          <div
            v-if="megaOpen"
            class="absolute left-0 top-full grid w-[520px] grid-cols-2 gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-4 shadow-2xl"
          >
            <NuxtLink
              v-for="category in categoryItems"
              :key="category.slug"
              :to="`/categories/${category.slug}`"
              class="rounded-lg px-3 py-3 text-sm font-semibold hover:bg-[var(--cream)]"
              @click="megaOpen = false"
            >
              {{ locale === 'km' ? category.km : category.en }}
            </NuxtLink>
          </div>
        </nav>

        <div class="relative ml-auto hidden w-full max-w-xl md:block">
          <label class="sr-only" for="store-search">{{ t('header.search') }}</label>
          <div
            class="flex h-11 items-center rounded-full border border-[var(--border)] bg-[var(--surface-raised)] px-4 focus-within:border-[var(--gold)] focus-within:ring-2 focus-within:ring-[var(--gold)]/20"
          >
            <Icon name="heroicons:magnifying-glass" class="h-5 w-5 text-[var(--text-muted)]" />
            <input
              id="store-search"
              ref="searchInput"
              v-model="query"
              type="search"
              class="min-w-0 flex-1 bg-transparent px-3 text-sm outline-none"
              :placeholder="t('header.searchPlaceholder')"
            />
          </div>
          <div
            v-if="suggestions.length"
            class="absolute left-0 right-0 top-[calc(100%+8px)] rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] p-2 shadow-xl"
          >
            <NuxtLink
              v-for="book in suggestions"
              :key="book.id"
              :to="`/books/${book.slug}`"
              class="block rounded-md px-3 py-2 text-sm hover:bg-[var(--cream)]"
            >
              {{ locale === 'km' ? book.title_km : book.title_en }}
              <span class="ml-2 text-xs text-[var(--text-muted)]">{{
                locale === 'km' ? book.author_km : book.author_en
              }}</span>
            </NuxtLink>
          </div>
        </div>

        <div class="ml-auto flex shrink-0 items-center gap-1 md:ml-0">
          <button
            type="button"
            class="hidden h-10 items-center rounded-full px-2 text-xs font-bold sm:flex"
            :aria-label="`Switch to ${locale === 'en' ? 'Khmer' : 'English'}`"
            @click="setLocale(locale === 'en' ? 'km' : 'en')"
          >
            {{ locale === 'en' ? 'KM' : 'EN' }}
          </button>
          <button
            type="button"
            class="hidden h-10 items-center rounded-full px-2 text-xs font-bold sm:flex"
            aria-label="Currency is USD"
          >
            USD
          </button>
          <button
            type="button"
            class="grid h-10 w-10 place-items-center rounded-full hover:bg-[var(--cream)]"
            :aria-label="dark ? 'Use light mode' : 'Use dark mode'"
            @click="toggleDark"
          >
            <Icon :name="dark ? 'heroicons:sun' : 'heroicons:moon'" class="h-5 w-5" />
          </button>
          <button
            type="button"
            class="hidden h-10 w-10 place-items-center rounded-full hover:bg-[var(--cream)] md:grid"
            aria-label="Wishlist"
          >
            <Icon name="heroicons:heart" class="h-5 w-5" />
          </button>
          <NuxtLink
            to="/account"
            class="hidden h-10 w-10 place-items-center rounded-full hover:bg-[var(--cream)] md:grid"
            aria-label="Account"
          >
            <Icon name="heroicons:user-circle" class="h-5 w-5" />
          </NuxtLink>
          <button
            type="button"
            class="relative grid h-10 w-10 place-items-center rounded-full hover:bg-[var(--cream)]"
            aria-label="Shopping cart"
            @click="cartOpen = true"
          >
            <Icon name="heroicons:shopping-bag" class="h-5 w-5" />
            <span
              class="absolute right-0 top-0 grid h-5 min-w-5 place-items-center rounded-full bg-[var(--gold)] px-1 text-[10px] font-bold text-[#1c1a17]"
              >{{ cartCount }}</span
            >
          </button>
        </div>
      </div>
    </header>

    <UiDrawer :open="mobileOpen" :title="t('header.menu')" @close="mobileOpen = false">
      <div class="mb-5 flex h-11 items-center rounded-full border border-[var(--border)] px-4">
        <Icon name="heroicons:magnifying-glass" class="h-5 w-5" />
        <input
          v-model="query"
          type="search"
          class="min-w-0 flex-1 bg-transparent px-3 text-sm outline-none"
          :placeholder="t('header.searchPlaceholder')"
        />
      </div>
      <nav class="grid gap-1">
        <NuxtLink
          v-for="item in [
            'Khmer Literature',
            'Fiction',
            'Children',
            'Education',
            'Self-help',
            'Business',
            'History',
            'Comics',
          ]"
          :key="item"
          to="/books"
          class="rounded-lg px-3 py-3 text-sm font-medium hover:bg-[var(--cream)]"
          @click="mobileOpen = false"
          >{{ item }}</NuxtLink
        >
      </nav>
    </UiDrawer>
    <UiDrawer :open="cartOpen" :title="t('header.cart')" @close="cartOpen = false">
      <p class="text-sm text-[var(--text-muted)]">{{ cartCount }} {{ t('home.books') }}</p>
      <div class="mt-5 rounded-xl border border-[var(--border)] p-4">
        <p class="text-sm font-bold">{{ t('header.cart') }}</p>
        <NuxtLink
          to="/cart"
          class="mt-4 flex h-11 w-full items-center justify-center rounded-full bg-[var(--primary)] text-sm font-bold text-white"
          @click="cartOpen = false"
          >{{ t('header.cart') }}</NuxtLink
        >
      </div>
    </UiDrawer>
    <nav
      class="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 border-t border-[var(--border)] bg-[var(--surface)] px-2 py-2 md:hidden"
      aria-label="Mobile navigation"
    >
      <NuxtLink to="/" class="grid place-items-center gap-1 text-[10px]"
        ><Icon name="heroicons:home" class="h-5 w-5" />{{ t('header.home') }}</NuxtLink
      >
      <NuxtLink to="/categories" class="grid place-items-center gap-1 text-[10px]"
        ><Icon name="heroicons:squares-2x2" class="h-5 w-5" />{{ t('header.categories') }}</NuxtLink
      >
      <button type="button" class="grid place-items-center gap-1 text-[10px]" @click="searchInput?.focus()">
        <Icon name="heroicons:magnifying-glass" class="h-5 w-5" />{{ t('header.search') }}
      </button>
      <button type="button" class="grid place-items-center gap-1 text-[10px]" @click="cartOpen = true">
        <Icon name="heroicons:shopping-bag" class="h-5 w-5" />{{ t('header.cart') }}
      </button>
      <NuxtLink to="/account" class="grid place-items-center gap-1 text-[10px]"
        ><Icon name="heroicons:user-circle" class="h-5 w-5" />{{ t('header.account') }}</NuxtLink
      >
    </nav>
  </div>
</template>
