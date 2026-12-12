<script setup lang="ts">
import { getCategoryName, mockCategories } from '~/lib/mock/categories'
import { mockBooks } from '~/lib/mock/books'

const { locale, t } = useI18n()
const money = useMoney()
const route = useRoute()
const root = ref<HTMLElement | null>(null)
const trigger = ref<HTMLButtonElement | null>(null)
const isOpen = ref(false)
const selectedSlug = ref(mockCategories.find((category) => !category.parent_slug)?.slug ?? '')
let openTimer: number | undefined
let closeTimer: number | undefined

const parentCategories = computed(() => mockCategories.filter((category) => !category.parent_slug))
const selectedParent = computed(
  () => parentCategories.value.find((category) => category.slug === selectedSlug.value) ?? parentCategories.value[0],
)
const subcategories = computed(() => {
  if (!selectedParent.value) return []
  const children = mockCategories.filter((category) => category.parent_slug === selectedParent.value?.slug)
  if (children.length) return children
  return mockCategories.filter(
    (category) =>
      !category.parent_slug &&
      category.group_slug === selectedParent.value?.group_slug &&
      category.slug !== selectedParent.value?.slug,
  )
})
const featuredBook = computed(() => mockBooks.find((book) => book.isBestseller) ?? mockBooks[0] ?? null)
const featuredTitle = computed(() =>
  featuredBook.value
    ? locale.value === 'km'
      ? featuredBook.value.title_km
      : featuredBook.value.title_en
    : '',
)
const featuredAuthor = computed(() =>
  featuredBook.value
    ? locale.value === 'km'
      ? featuredBook.value.author_km
      : featuredBook.value.author_en
    : '',
)

const clearTimers = () => {
  if (openTimer !== undefined) window.clearTimeout(openTimer)
  if (closeTimer !== undefined) window.clearTimeout(closeTimer)
  openTimer = undefined
  closeTimer = undefined
}

const openMenu = () => {
  clearTimers()
  isOpen.value = true
}

const scheduleOpen = () => {
  clearTimers()
  openTimer = window.setTimeout(openMenu, 150)
}

const closeMenu = (restoreFocus = false) => {
  clearTimers()
  isOpen.value = false
  if (restoreFocus) nextTick(() => trigger.value?.focus())
}

const scheduleClose = () => {
  clearTimers()
  closeTimer = window.setTimeout(() => closeMenu(), 150)
}

const focusMenuItem = (key: 'first' | 'last') => {
  nextTick(() => {
    const items = root.value?.querySelectorAll<HTMLElement>('[role="menuitem"]')
    if (!items?.length) return
    ;(key === 'first' ? items[0] : items[items.length - 1])?.focus()
  })
}

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && isOpen.value) {
    event.preventDefault()
    event.stopPropagation()
    closeMenu(true)
    return
  }

  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp' && event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') {
    return
  }

  event.preventDefault()
  if (!isOpen.value) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      openMenu()
      focusMenuItem('first')
    }
    return
  }

  const items = Array.from(root.value?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])
  if (!items.length) return
  const currentIndex = items.indexOf(document.activeElement as HTMLElement)
  const forward = event.key === 'ArrowDown' || event.key === 'ArrowRight'
  const nextIndex = forward
    ? (currentIndex + 1 + items.length) % items.length
    : (currentIndex - 1 + items.length) % items.length
  items[nextIndex]?.focus()
}

const onPointerDown = (event: PointerEvent) => {
  if (event.target instanceof Node && !root.value?.contains(event.target)) closeMenu()
}

watch(
  () => route.fullPath,
  () => closeMenu(),
)

onMounted(() => document.addEventListener('pointerdown', onPointerDown))
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', onPointerDown)
  clearTimers()
})
</script>

<template>
  <div ref="root" class="relative" @mouseenter="scheduleOpen" @mouseleave="scheduleClose" @keydown="handleKeydown">
    <button
      ref="trigger"
      type="button"
      class="flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-semibold text-[var(--text)] transition-colors hover:bg-[var(--cream)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
      aria-haspopup="menu"
      aria-controls="header-category-menu"
      :aria-expanded="isOpen"
      @click="isOpen ? closeMenu() : openMenu()"
    >
      {{ t('header.categories') }}
      <Icon
        name="heroicons:chevron-down"
        class="h-4 w-4 transition-transform duration-150 motion-reduce:transition-none"
        :class="{ 'rotate-180': isOpen }"
        aria-hidden="true"
      />
    </button>

    <Transition name="mega-menu">
      <div
        v-if="isOpen"
        id="header-category-menu"
        class="fixed inset-x-0 z-[60] border-b border-[var(--border)] bg-[var(--surface-raised)] text-[var(--text)] shadow-2xl"
        :style="{ top: 'var(--header-menu-top)' }"
        role="menu"
        :aria-label="t('header.categories')"
      >
        <div class="mx-auto grid max-h-[min(70vh,560px)] max-w-[1280px] grid-cols-1 gap-5 overflow-y-auto p-4 sm:p-6 lg:grid-cols-[1fr_1.2fr_0.9fr] lg:gap-8 lg:px-8 lg:py-3">
          <section role="group" :aria-label="t('header.megaBrowse')">
            <h2 class="mb-3 text-xs font-bold tracking-wide text-[var(--text-muted)]">
              {{ t('header.megaBrowse') }}
            </h2>
            <nav class="grid gap-1">
              <NuxtLink
                v-for="category in parentCategories"
                :key="category.slug"
                :to="`/categories/${category.slug}`"
                role="menuitem"
                class="mega-menu-item flex min-h-10 items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold text-[var(--text)] transition-colors hover:bg-[var(--cream)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
                :class="{ 'bg-[var(--cream)]': selectedSlug === category.slug }"
                @mouseenter="selectedSlug = category.slug"
                @focus="selectedSlug = category.slug"
                @click="closeMenu()"
              >
                <Icon :name="category.icon" class="h-5 w-5 shrink-0 text-[var(--gold)]" aria-hidden="true" />
                <span class="min-w-0 flex-1">{{ getCategoryName(category, locale) }}</span>
                <Icon name="heroicons:chevron-right" class="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
              </NuxtLink>
            </nav>
          </section>

          <section role="group" :aria-label="t('header.megaSubcategories')">
            <h2 class="mb-3 text-xs font-bold tracking-wide text-[var(--text-muted)]">
              {{ t('header.megaSubcategories') }}
            </h2>
            <nav class="grid grid-cols-1 gap-1 sm:grid-cols-2 lg:grid-cols-1">
              <NuxtLink
                v-for="category in subcategories"
                :key="category.slug"
                :to="`/categories/${category.slug}`"
                role="menuitem"
                class="mega-menu-item flex min-h-10 items-center rounded-lg px-3 py-2 text-sm text-[var(--text)] transition-colors hover:bg-[var(--cream)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
                @click="closeMenu()"
              >
                {{ getCategoryName(category, locale) }}
              </NuxtLink>
            </nav>
            <NuxtLink
              v-if="selectedParent"
              :to="`/categories/${selectedParent.slug}`"
              role="menuitem"
              class="mega-menu-item mt-3 inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-[var(--primary)] hover:bg-[var(--cream)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
              @click="closeMenu()"
            >
              {{ getCategoryName(selectedParent, locale) }}
              <Icon name="heroicons:arrow-right" class="h-4 w-4" aria-hidden="true" />
            </NuxtLink>
          </section>

          <NuxtLink
            v-if="featuredBook"
            :to="`/books/${featuredBook.slug}`"
            role="menuitem"
            class="mega-menu-item grid min-h-44 grid-cols-[96px_1fr] items-center gap-4 rounded-xl border border-[var(--border)] bg-[var(--page-bg)] p-4 transition-colors hover:border-[var(--gold)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
            @click="closeMenu()"
          >
            <img
              v-if="featuredBook.coverUrl"
              :src="featuredBook.coverUrl"
              alt=""
              width="96"
              height="144"
              loading="lazy"
              class="h-36 w-24 rounded-md object-cover shadow-md"
            />
            <span class="min-w-0">
              <span class="block text-xs font-semibold text-[var(--gold)]">{{ t('header.megaFeatured') }}</span>
              <strong class="mt-2 block font-serif text-lg leading-snug">{{ featuredTitle }}</strong>
              <span class="mt-1 block text-sm text-[var(--text-muted)]">{{ featuredAuthor }}</span>
              <span class="mt-3 block text-sm font-bold">{{ money.format(featuredBook.price_usd) }}</span>
            </span>
          </NuxtLink>

          <nav class="col-span-full border-t border-[var(--border)] pt-3" role="presentation">
            <NuxtLink
              to="/categories"
              role="menuitem"
              class="mega-menu-item inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-bold text-[var(--primary)] hover:bg-[var(--cream)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
              @click="closeMenu()"
            >
              {{ t('categoriesPage.viewAllCategories') }}
              <Icon name="heroicons:arrow-right" class="h-4 w-4" aria-hidden="true" />
            </NuxtLink>
          </nav>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.mega-menu-enter-active,
.mega-menu-leave-active {
  transition: opacity 150ms ease, transform 150ms ease;
}

.mega-menu-enter-from,
.mega-menu-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

@media (prefers-reduced-motion: reduce) {
  .mega-menu-enter-active,
  .mega-menu-leave-active {
    transition: none;
  }
}
</style>
