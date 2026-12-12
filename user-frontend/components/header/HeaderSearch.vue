<script setup lang="ts">
import { getCategoryName, mockCategories } from '~/lib/mock/categories'
import { mockBooks } from '~/lib/mock/books'
import type { Book } from '~/lib/mock/types'

type SearchMode = 'desktop' | 'drawer' | 'overlay'

interface AuthorSuggestion {
  name_en: string
  name_km: string
  slug: string
}

type SearchOption =
  | { kind: 'book'; book: Book }
  | { kind: 'author'; author: AuthorSuggestion }
  | { kind: 'category'; category: (typeof mockCategories)[number] }
  | { kind: 'recent'; search: string }

const props = defineProps<{ mode: SearchMode }>()
const emit = defineEmits<{ close: [] }>()
const { locale, t } = useI18n()
const route = useRoute()
const money = useMoney()
const { query, recentSearches, rememberSearch, clearRecentSearches } = useHeaderSearch()
const input = ref<HTMLInputElement | null>(null)
const root = ref<HTMLElement | null>(null)
const dropdownOpen = ref(false)
const loading = ref(false)
const debouncedQuery = ref('')
const activeIndex = ref(-1)
let debounceTimer: number | undefined

const inputId = computed(() => `header-search-${props.mode}`)
const listboxId = computed(() => `${inputId.value}-suggestions`)
const normalize = (value: string) => value.normalize('NFC').toLocaleLowerCase(locale.value)
const searchTerm = computed(() => normalize(debouncedQuery.value.trim()))
const suggestionsVisible = computed(() =>
  dropdownOpen.value && (loading.value || Boolean(debouncedQuery.value.trim()) || recentSearches.value.length > 0),
)

const bookMatches = computed(() => {
  if (!searchTerm.value) return []
  return mockBooks
    .filter((book) =>
      normalize(
        `${book.title_en} ${book.title_km} ${book.author_en} ${book.author_km} ${book.isbn}`,
      ).includes(searchTerm.value),
    )
    .slice(0, 4)
})

const authorMatches = computed<AuthorSuggestion[]>(() => {
  if (!searchTerm.value) return []
  const seenAuthors = new Set<string>()
  return mockBooks
    .filter((book) => normalize(`${book.author_en} ${book.author_km}`).includes(searchTerm.value))
    .filter((book) => {
      if (seenAuthors.has(book.author_en)) return false
      seenAuthors.add(book.author_en)
      return true
    })
    .slice(0, 3)
    .map((book) => ({
      name_en: book.author_en,
      name_km: book.author_km,
      slug: book.author_en.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    }))
})

const categoryMatches = computed(() => {
  if (!searchTerm.value) return []
  return mockCategories
    .filter((category) => normalize(`${category.name_en} ${category.name_km}`).includes(searchTerm.value))
    .slice(0, 4)
})

const options = computed<SearchOption[]>(() => {
  if (!searchTerm.value) {
    return recentSearches.value.map((search) => ({ kind: 'recent', search }))
  }
  return [
    ...bookMatches.value.map((book) => ({ kind: 'book' as const, book })),
    ...authorMatches.value.map((author) => ({ kind: 'author' as const, author })),
    ...categoryMatches.value.map((category) => ({ kind: 'category' as const, category })),
  ]
})

const activeDescendant = computed(() => {
  if (!dropdownOpen.value || loading.value || activeIndex.value < 0) return undefined
  return `${listboxId.value}-option-${activeIndex.value}`
})

const lastOptionIndex = computed(() => {
  if (searchTerm.value) return options.value.length
  return options.value.length - 1
})

const displayBookTitle = (book: Book) => locale.value === 'km' ? book.title_km : book.title_en
const displayBookAuthor = (book: Book) => locale.value === 'km' ? book.author_km : book.author_en
const displayAuthorName = (author: AuthorSuggestion) =>
  locale.value === 'km' ? author.name_km : author.name_en

const highlightParts = (text: string) => {
  const term = searchTerm.value
  const normalizedText = text.normalize('NFC')
  const start = term ? normalize(normalizedText).indexOf(term) : -1
  if (start < 0) return [{ text: normalizedText, highlighted: false }]
  return [
    { text: normalizedText.slice(0, start), highlighted: false },
    { text: normalizedText.slice(start, start + debouncedQuery.value.trim().length), highlighted: true },
    {
      text: normalizedText.slice(start + debouncedQuery.value.trim().length),
      highlighted: false,
    },
  ].filter((part) => part.text.length > 0)
}

const rememberAndSearch = (search: string) => {
  const value = search.trim()
  if (!value) return
  rememberSearch(value)
  dropdownOpen.value = false
  query.value = value
  if (props.mode === 'overlay') emit('close')
  navigateTo({ path: '/search', query: { q: value } })
}

const selectOption = (option: SearchOption) => {
  if (option.kind === 'recent') {
    rememberAndSearch(option.search)
    return
  }

  const destination = option.kind === 'book'
    ? `/books/${option.book.slug}`
    : option.kind === 'author'
      ? `/authors/${option.author.slug}`
      : `/categories/${option.category.slug}`
  rememberSearch(query.value)
  dropdownOpen.value = false
  if (props.mode === 'overlay') emit('close')
  navigateTo(destination)
}

const submitSearch = () => rememberAndSearch(query.value)

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    event.preventDefault()
    if (props.mode === 'overlay') {
      event.stopPropagation()
      emit('close')
    } else if (dropdownOpen.value) {
      event.stopPropagation()
      dropdownOpen.value = false
      activeIndex.value = -1
      input.value?.focus()
    }
    return
  }

  if (event.key === 'Enter' && dropdownOpen.value && !loading.value && activeIndex.value >= 0) {
    event.preventDefault()
    const option = options.value[activeIndex.value]
    if (option) selectOption(option)
    else if (searchTerm.value && activeIndex.value === options.value.length) submitSearch()
    return
  }

  if (!dropdownOpen.value || loading.value) return
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    activeIndex.value = Math.min(activeIndex.value + 1, lastOptionIndex.value)
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    activeIndex.value = Math.max(activeIndex.value - 1, -1)
  }
}

const onDocumentPointerDown = (event: PointerEvent) => {
  if (event.target instanceof Node && !root.value?.contains(event.target)) {
    dropdownOpen.value = false
    activeIndex.value = -1
  }
}

watch(query, (value) => {
  if (debounceTimer !== undefined) window.clearTimeout(debounceTimer)
  activeIndex.value = -1
  if (!value.trim()) {
    debouncedQuery.value = ''
    loading.value = false
    return
  }

  loading.value = true
  debounceTimer = window.setTimeout(() => {
    debouncedQuery.value = value
    loading.value = false
  }, 200)
})

watch(
  () => route.fullPath,
  () => {
    query.value = ''
    debouncedQuery.value = ''
    dropdownOpen.value = false
  },
)

onMounted(() => {
  document.addEventListener('pointerdown', onDocumentPointerDown)
  if (props.mode === 'overlay') input.value?.focus()
})

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onDocumentPointerDown)
  if (debounceTimer !== undefined) window.clearTimeout(debounceTimer)
})

defineExpose({ focus: () => input.value?.focus() })
</script>

<template>
  <div ref="root" class="relative w-full min-w-0">
    <form class="relative" role="search" @submit.prevent="submitSearch">
      <label class="sr-only" :for="inputId">{{ t('header.search') }}</label>
      <div
        class="flex h-11 min-w-0 items-center rounded-full border border-[var(--border)] bg-[var(--surface-raised)] px-3 text-[var(--text)] transition-colors focus-within:border-[var(--gold)] focus-within:ring-2 focus-within:ring-[var(--gold)]/25"
      >
        <Icon
          name="heroicons:magnifying-glass"
          class="h-5 w-5 shrink-0 text-[var(--text-muted)]"
          aria-hidden="true"
        />
        <input
          :id="inputId"
          ref="input"
          v-model="query"
          type="text"
          role="combobox"
          aria-autocomplete="list"
          :aria-label="t('header.search')"
          :aria-controls="suggestionsVisible && !loading ? listboxId : undefined"
          :aria-expanded="suggestionsVisible"
          :aria-activedescendant="activeDescendant"
          class="h-full min-w-0 flex-1 bg-transparent px-3 text-sm leading-relaxed text-[var(--text)] outline-none placeholder:text-[var(--text-muted)]"
          :placeholder="t('header.searchPlaceholder')"
          autocomplete="off"
          @focus="dropdownOpen = true"
          @keydown="handleKeydown"
        />
        <button
          v-if="query.trim()"
          type="button"
          class="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[var(--text-muted)] transition-colors hover:bg-[var(--cream)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
          :aria-label="t('header.searchClear')"
          :title="t('header.searchClear')"
          @click="query = ''; input?.focus()"
        >
          <Icon name="heroicons:x-mark" class="h-4 w-4" aria-hidden="true" />
        </button>
        <kbd
          v-if="mode === 'desktop' && !query"
          class="hidden rounded border border-[var(--border)] px-1.5 py-0.5 text-[10px] leading-none text-[var(--text-muted)] xl:inline-flex"
          aria-hidden="true"
        >
          {{ t('header.searchShortcut') }}
        </kbd>
      </div>
    </form>

    <div
      v-if="suggestionsVisible"
      class="absolute left-0 right-0 top-[calc(100%+8px)] z-[70] max-h-[min(70vh,520px)] overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--surface-raised)] p-2 text-[var(--text)] shadow-2xl"
    >
      <div v-if="loading" class="grid gap-2 p-3" role="status" :aria-label="t('header.searchLoading')">
        <span class="h-4 w-32 animate-pulse rounded bg-[var(--cream)]" aria-hidden="true" />
        <span v-for="index in 3" :key="index" class="h-12 animate-pulse rounded-lg bg-[var(--cream)]" aria-hidden="true" />
      </div>

      <template v-else-if="!searchTerm">
        <div v-if="recentSearches.length" class="p-2">
          <div class="mb-1 flex items-center justify-between gap-3">
            <h2 class="text-xs font-bold text-[var(--text-muted)]">{{ t('header.searchRecent') }}</h2>
            <button
              type="button"
              class="min-h-9 rounded-md px-2 text-xs font-semibold text-[var(--primary)] hover:bg-[var(--cream)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
              @click="clearRecentSearches"
            >
              {{ t('header.searchClearRecent') }}
            </button>
          </div>
          <div :id="listboxId" role="listbox" :aria-label="t('header.searchRecent')" class="grid gap-1">
            <button
              v-for="(search, index) in recentSearches"
              :id="`${listboxId}-option-${index}`"
              :key="`${search}-${index}`"
              type="button"
              role="option"
              :aria-selected="activeIndex === index"
              class="flex min-h-10 items-center gap-3 rounded-lg px-3 text-start text-sm hover:bg-[var(--cream)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
              :class="{ 'bg-[var(--cream)]': activeIndex === index }"
              @click="rememberAndSearch(search)"
            >
              <Icon name="heroicons:clock" class="h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
              {{ search }}
            </button>
          </div>
        </div>
      </template>

      <template v-else>
        <p v-if="!options.length" role="status" class="px-3 py-5 text-center text-sm text-[var(--text-muted)]">
          {{ t('header.searchEmpty') }}
        </p>

        <div :id="listboxId" role="listbox" :aria-label="t('header.search')" class="grid gap-1">
          <section v-if="bookMatches.length" role="group" :aria-label="t('header.searchBooks')">
            <h2 class="px-3 pb-1 pt-2 text-xs font-bold text-[var(--text-muted)]">
              {{ t('header.searchBooks') }}
            </h2>
            <NuxtLink
              v-for="(book, index) in bookMatches"
              :id="`${listboxId}-option-${index}`"
              :key="book.id"
              :to="`/books/${book.slug}`"
              role="option"
              :aria-selected="activeIndex === index"
              class="flex min-h-14 items-center gap-3 rounded-lg px-3 py-2 text-start transition-colors hover:bg-[var(--cream)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
              :class="{ 'bg-[var(--cream)]': activeIndex === index }"
              @click="rememberSearch(query)"
            >
              <img
                v-if="book.coverUrl"
                :src="book.coverUrl"
                alt=""
                width="36"
                height="48"
                loading="lazy"
                class="h-12 w-9 shrink-0 rounded object-cover"
              />
              <span class="min-w-0 flex-1">
                <strong class="block truncate text-sm font-semibold">
                  <template v-for="(part, partIndex) in highlightParts(displayBookTitle(book))" :key="partIndex">
                    <mark v-if="part.highlighted" class="bg-transparent font-bold text-[var(--primary)]">{{ part.text }}</mark>
                    <template v-else>{{ part.text }}</template>
                  </template>
                </strong>
                <span class="block truncate text-xs text-[var(--text-muted)]">
                  <template v-for="(part, partIndex) in highlightParts(displayBookAuthor(book))" :key="partIndex">
                    <mark v-if="part.highlighted" class="bg-transparent font-semibold text-[var(--primary)]">{{ part.text }}</mark>
                    <template v-else>{{ part.text }}</template>
                  </template>
                </span>
              </span>
              <span class="shrink-0 text-xs font-semibold">{{ money.format(book.price_usd) }}</span>
            </NuxtLink>
          </section>

          <section
            v-if="authorMatches.length"
            role="group"
            :aria-label="t('header.searchAuthors')"
          >
            <h2 class="px-3 pb-1 pt-2 text-xs font-bold text-[var(--text-muted)]">
              {{ t('header.searchAuthors') }}
            </h2>
            <NuxtLink
              v-for="(author, index) in authorMatches"
              :id="`${listboxId}-option-${bookMatches.length + index}`"
              :key="author.slug"
              :to="`/authors/${author.slug}`"
              role="option"
              :aria-selected="activeIndex === bookMatches.length + index"
              class="flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm hover:bg-[var(--cream)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
              :class="{ 'bg-[var(--cream)]': activeIndex === bookMatches.length + index }"
              @click="rememberSearch(query)"
            >
              <Icon name="heroicons:user" class="h-4 w-4 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
              <span class="min-w-0 flex-1 truncate">
                <template v-for="(part, partIndex) in highlightParts(displayAuthorName(author))" :key="partIndex">
                  <mark v-if="part.highlighted" class="bg-transparent font-semibold text-[var(--primary)]">{{ part.text }}</mark>
                  <template v-else>{{ part.text }}</template>
                </template>
              </span>
            </NuxtLink>
          </section>

          <section
            v-if="categoryMatches.length"
            role="group"
            :aria-label="t('header.searchCategories')"
          >
            <h2 class="px-3 pb-1 pt-2 text-xs font-bold text-[var(--text-muted)]">
              {{ t('header.searchCategories') }}
            </h2>
            <NuxtLink
              v-for="(category, index) in categoryMatches"
              :id="`${listboxId}-option-${bookMatches.length + authorMatches.length + index}`"
              :key="category.slug"
              :to="`/categories/${category.slug}`"
              role="option"
              :aria-selected="activeIndex === bookMatches.length + authorMatches.length + index"
              class="flex min-h-10 items-center gap-3 rounded-lg px-3 text-sm hover:bg-[var(--cream)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
              :class="{ 'bg-[var(--cream)]': activeIndex === bookMatches.length + authorMatches.length + index }"
              @click="rememberSearch(query)"
            >
              <Icon :name="category.icon" class="h-4 w-4 shrink-0 text-[var(--gold)]" aria-hidden="true" />
              <span class="min-w-0 flex-1 truncate">
                <template v-for="(part, partIndex) in highlightParts(getCategoryName(category, locale))" :key="partIndex">
                  <mark v-if="part.highlighted" class="bg-transparent font-semibold text-[var(--primary)]">{{ part.text }}</mark>
                  <template v-else>{{ part.text }}</template>
                </template>
              </span>
            </NuxtLink>
          </section>
          <NuxtLink
            :id="`${listboxId}-option-${options.length}`"
            :to="{ path: '/search', query: { q: query.trim() } }"
            role="option"
            :aria-selected="activeIndex === options.length"
            class="mt-2 flex min-h-11 items-center justify-between gap-3 border-t border-[var(--border)] px-3 pt-2 text-sm font-semibold text-[var(--primary)] hover:bg-[var(--cream)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
            :class="{ 'bg-[var(--cream)]': activeIndex === options.length }"
            @click="rememberSearch(query)"
          >
            <span class="min-w-0 truncate">{{ t('header.searchAll', { query: query.trim() }) }}</span>
            <Icon name="heroicons:arrow-right" class="h-4 w-4 shrink-0" aria-hidden="true" />
          </NuxtLink>
        </div>
      </template>
    </div>
  </div>
</template>
