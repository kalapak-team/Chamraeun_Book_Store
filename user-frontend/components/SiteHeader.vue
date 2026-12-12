<script setup lang="ts">
import HeaderMegaMenu from '~/components/header/HeaderMegaMenu.vue'
import HeaderMobileDrawer from '~/components/header/HeaderMobileDrawer.vue'
import HeaderPreferences from '~/components/header/HeaderPreferences.vue'
import HeaderSearch from '~/components/header/HeaderSearch.vue'
import UiDrawer from '~/components/ui/UiDrawer.vue'

const { locale, t } = useI18n()
const route = useRoute()
const cart = useCartStore()
const wishlist = useWishlistStore()
const money = useMoney()
const account = useAccountMock()
const authenticated = useCookie<boolean>('chamraeun-authenticated', { default: () => false })
const role = useCookie<string | null>('chamraeun-role', { default: () => null })
const compact = ref(false)
const dark = ref(false)
const mobileDrawerOpen = ref(false)
const mobileSearchOpen = ref(false)
const accountMenuOpen = ref(false)
const accountRoot = ref<HTMLElement | null>(null)
const accountTrigger = ref<HTMLButtonElement | null>(null)
const mobileSearchTrigger = ref<HTMLButtonElement | null>(null)
const mobileSearchDialog = ref<HTMLElement | null>(null)
let scrollListener: (() => void) | undefined
let keyListener: ((event: KeyboardEvent) => void) | undefined
let pointerListener: ((event: PointerEvent) => void) | undefined

const initials = computed(() =>
  account.value.profile.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join(''),
)
const countBadge = (count: number) => count > 99 ? '99+' : String(count)
const headerMenuTop = computed(() => compact.value ? '60px' : '72px')
const stickyOffset = 'top-0'

const toggleDark = () => {
  dark.value = !dark.value
  document.documentElement.classList.toggle('dark', dark.value)
  localStorage.setItem('chamraeun-theme', dark.value ? 'dark' : 'light')
}

const closeAccountMenu = (restoreFocus = false) => {
  accountMenuOpen.value = false
  if (restoreFocus) nextTick(() => accountTrigger.value?.focus())
}

const toggleAccountMenu = () => {
  accountMenuOpen.value = !accountMenuOpen.value
}

const handleAccountKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && accountMenuOpen.value) {
    event.preventDefault()
    event.stopPropagation()
    closeAccountMenu(true)
    return
  }
  if (!accountMenuOpen.value || !['ArrowDown', 'ArrowUp'].includes(event.key)) return

  event.preventDefault()
  const items = Array.from(accountRoot.value?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])
  if (!items.length) return
  const index = items.indexOf(document.activeElement as HTMLElement)
  const nextIndex = event.key === 'ArrowDown'
    ? (index + 1 + items.length) % items.length
    : (index - 1 + items.length) % items.length
  items[nextIndex]?.focus()
}

const closeMobileSearch = () => {
  mobileSearchOpen.value = false
  nextTick(() => mobileSearchTrigger.value?.focus())
}

const openMobileSearch = () => {
  mobileSearchOpen.value = true
}

const trapSearchDialogFocus = (event: KeyboardEvent) => {
  if (event.key !== 'Tab' || !mobileSearchDialog.value) return
  const focusable = Array.from(
    mobileSearchDialog.value.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
    ),
  )
  if (!focusable.length) return
  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last?.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first?.focus()
  }
}

const handleGlobalKeydown = (event: KeyboardEvent) => {
  if (
    event.key !== '/' ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    (event.target instanceof HTMLElement &&
      (event.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName)))
  ) {
    return
  }
  event.preventDefault()
  if (window.innerWidth < 1024) openMobileSearch()
  else document.getElementById('header-search-desktop')?.focus()
}

const handleDocumentPointerDown = (event: PointerEvent) => {
  if (event.target instanceof Node && !accountRoot.value?.contains(event.target)) {
    closeAccountMenu()
  }
}

const logout = async () => {
  authenticated.value = false
  role.value = null
  closeAccountMenu()
  await navigateTo('/login')
}

watch(
  () => route.fullPath,
  () => {
    closeAccountMenu()
    mobileDrawerOpen.value = false
    mobileSearchOpen.value = false
  },
)

watch(locale, (value) => {
  if (import.meta.client) document.documentElement.setAttribute('lang', value)
}, { immediate: true })

useHead(() => ({ htmlAttrs: { lang: locale.value } }))

onMounted(() => {
  dark.value = localStorage.getItem('chamraeun-theme') === 'dark'
  document.documentElement.classList.toggle('dark', dark.value)
  scrollListener = () => { compact.value = window.scrollY > 40 }
  keyListener = handleGlobalKeydown
  pointerListener = handleDocumentPointerDown
  window.addEventListener('scroll', scrollListener, { passive: true })
  window.addEventListener('keydown', keyListener)
  document.addEventListener('pointerdown', pointerListener)
  scrollListener()
})

onBeforeUnmount(() => {
  if (scrollListener) window.removeEventListener('scroll', scrollListener)
  if (keyListener) window.removeEventListener('keydown', keyListener)
  if (pointerListener) document.removeEventListener('pointerdown', pointerListener)
})
</script>

<template>
  <header
    class="sticky z-40 transition-[top] duration-150 motion-reduce:transition-none"
    :class="stickyOffset"
    :style="{ '--header-menu-top': headerMenuTop }"
  >
    <div v-if="!compact" class="h-9 bg-[var(--primary)] text-white">
      <div class="mx-auto flex h-full max-w-[1280px] items-center gap-2 px-4 sm:gap-4 sm:px-6 lg:px-8">
        <Icon name="heroicons:tag" class="h-4 w-4 shrink-0 text-[var(--gold)]" aria-hidden="true" />
        <p class="min-w-0 flex-1 truncate text-xs font-semibold sm:text-sm">
          {{ t('header.promoAnnouncement') }}
        </p>
        <NuxtLink
          to="/deals"
          class="flex min-h-7 shrink-0 items-center gap-1 rounded-full bg-[var(--gold)] px-2.5 text-[11px] font-bold text-[#21180d] transition-colors hover:bg-[#d2aa65] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-3 sm:text-xs"
        >
          {{ t('header.promoCta') }}
          <Icon name="heroicons:arrow-right" class="h-3.5 w-3.5" aria-hidden="true" />
        </NuxtLink>
      </div>
    </div>

    <div
      class="bg-[var(--surface)]/95 backdrop-blur"
      :class="compact ? 'h-[60px]' : 'h-[60px] lg:h-[72px]'"
    >
      <div
        class="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-3 border-b border-[var(--border)] px-4 transition-[height,box-shadow] duration-150 motion-reduce:transition-none sm:px-6 lg:gap-5 lg:px-8"
        :class="compact ? 'h-[60px] shadow-[0_6px_18px_-12px_rgba(27,25,22,0.3)]' : 'h-[60px] lg:h-[72px]'"
      >
        <div class="grid h-full min-w-0 flex-1 grid-cols-[44px_minmax(0,1fr)_auto] items-center gap-2 lg:flex lg:flex-none lg:gap-5">
          <button
            type="button"
            class="grid h-11 w-11 place-items-center rounded-full text-[var(--text)] transition-colors hover:bg-[var(--cream)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)] lg:hidden"
            :aria-label="t('header.openMenu')"
            aria-controls="mobile-navigation-drawer"
            :aria-expanded="mobileDrawerOpen"
            :title="t('header.openMenu')"
            @click="mobileDrawerOpen = true"
          >
            <Icon name="heroicons:bars-3" class="h-6 w-6" aria-hidden="true" />
          </button>

          <NuxtLink
            to="/"
            class="flex min-w-0 items-center justify-center focus-visible:rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)] lg:justify-start"
            :aria-label="t('app.name')"
          >
            <img
              src="/images/chamraeun-book-store-logo.png"
              :alt="t('app.name')"
              :width="compact ? 60 : 72"
              :height="compact ? 40 : 48"
              :class="compact ? 'h-10 w-[60px]' : 'h-10 w-[60px] lg:h-12 lg:w-[72px]'"
              class="brand-logo shrink-0 object-contain transition-[width,height] duration-150 motion-reduce:transition-none"
              loading="eager"
              fetchpriority="high"
            />
          </NuxtLink>

          <div class="hidden lg:block">
            <HeaderMegaMenu />
          </div>

          <div class="hidden min-w-0 flex-1 lg:block">
            <HeaderSearch mode="desktop" />
          </div>
        </div>

        <div class="flex shrink-0 items-center gap-1">
          <div class="hidden lg:block">
            <HeaderPreferences :dark="dark" @toggle-dark="toggleDark" />
          </div>

          <button
            type="button"
            class="grid h-11 w-11 place-items-center rounded-full text-[var(--text)] transition-colors hover:bg-[var(--cream)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)] lg:hidden"
            :aria-label="t('header.openSearch')"
            aria-controls="header-search-dialog"
            :aria-expanded="mobileSearchOpen"
            :title="t('header.openSearch')"
            @click="openMobileSearch"
          >
            <Icon name="heroicons:magnifying-glass" class="h-5 w-5" aria-hidden="true" />
          </button>

          <NuxtLink
            to="/wishlist"
            class="relative hidden h-11 w-11 place-items-center rounded-full text-[var(--text)] transition-colors hover:bg-[var(--cream)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)] lg:grid"
            :aria-label="t('header.wishlistAction', { count: wishlist.count })"
            :title="t('account.wishlist')"
          >
            <Icon name="heroicons:heart" class="h-5 w-5" aria-hidden="true" />
            <span
              v-if="wishlist.count"
              class="absolute right-1 top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[var(--gold)] px-1 text-[10px] font-bold tabular-nums text-[#21180d] transition-transform duration-150 motion-reduce:transition-none"
              aria-hidden="true"
            >
              {{ countBadge(wishlist.count) }}
            </span>
          </NuxtLink>

          <div ref="accountRoot" class="relative hidden lg:block" @keydown="handleAccountKeydown">
            <button
              ref="accountTrigger"
              type="button"
              class="grid h-11 w-11 place-items-center rounded-full text-[var(--text)] transition-colors hover:bg-[var(--cream)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
              aria-haspopup="menu"
                aria-controls="header-account-menu"
              :aria-expanded="accountMenuOpen"
              :aria-label="authenticated ? t('header.accountMenu') : t('header.accountAction')"
              :title="t('header.accountAction')"
              @click="toggleAccountMenu"
            >
              <span
                v-if="authenticated"
                class="grid h-8 w-8 place-items-center rounded-full bg-[var(--cream)] text-xs font-bold text-[var(--primary)]"
                aria-hidden="true"
              >{{ initials }}</span>
              <Icon v-else name="heroicons:user" class="h-5 w-5" aria-hidden="true" />
            </button>
            <div
              v-if="accountMenuOpen"
              id="header-account-menu"
              class="absolute right-0 top-[calc(100%+8px)] z-[70] w-64 rounded-2xl border border-[var(--border)] bg-[var(--surface-raised)] p-2 text-[var(--text)] shadow-2xl"
              role="menu"
              :aria-label="t('header.accountMenu')"
            >
              <template v-if="authenticated">
                <div class="border-b border-[var(--border)] px-3 py-2">
                  <p class="truncate text-sm font-semibold">{{ account.profile.name }}</p>
                  <p class="truncate text-xs text-[var(--text-muted)]">{{ account.profile.email }}</p>
                </div>
                <NuxtLink to="/account" role="menuitem" class="flex min-h-10 items-center rounded-lg px-3 text-sm hover:bg-[var(--cream)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]" @click="closeAccountMenu()">
                  {{ t('account.dashboard') }}
                </NuxtLink>
                <NuxtLink to="/account/orders" role="menuitem" class="flex min-h-10 items-center rounded-lg px-3 text-sm hover:bg-[var(--cream)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]" @click="closeAccountMenu()">
                  {{ t('account.orders') }}
                </NuxtLink>
                <NuxtLink to="/account/wishlist" role="menuitem" class="flex min-h-10 items-center rounded-lg px-3 text-sm hover:bg-[var(--cream)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]" @click="closeAccountMenu()">
                  {{ t('account.wishlist') }}
                </NuxtLink>
                <button type="button" role="menuitem" class="flex min-h-10 w-full items-center rounded-lg px-3 text-start text-sm text-[var(--text-muted)] hover:bg-[var(--cream)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]" @click="logout">
                  {{ t('account.logout') }}
                </button>
              </template>
              <template v-else>
                <NuxtLink to="/login" role="menuitem" class="flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold hover:bg-[var(--cream)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]" @click="closeAccountMenu()">
                  {{ t('account.login') }}
                </NuxtLink>
                <NuxtLink to="/register" role="menuitem" class="flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold hover:bg-[var(--cream)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]" @click="closeAccountMenu()">
                  {{ t('account.register') }}
                </NuxtLink>
              </template>
            </div>
          </div>

          <button
            type="button"
            class="relative grid h-11 w-11 place-items-center rounded-full text-[var(--text)] transition-colors hover:bg-[var(--cream)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
            aria-controls="cart-drawer"
            :aria-expanded="cart.open"
            :aria-label="t('header.cartAction', { count: cart.count })"
            :title="t('header.cart')"
            @click="cart.open = true"
          >
            <Icon name="heroicons:shopping-bag" class="h-5 w-5" aria-hidden="true" />
            <span
              v-if="cart.count"
              class="absolute right-1 top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[var(--gold)] px-1 text-[10px] font-bold tabular-nums text-[#21180d] transition-transform duration-150 motion-reduce:transition-none"
              aria-hidden="true"
            >
              {{ countBadge(cart.count) }}
            </span>
            <span class="hidden text-xs font-semibold 2xl:inline">{{ money.format(cart.subtotalUsd) }}</span>
          </button>
        </div>
      </div>
    </div>
  </header>

  <HeaderMobileDrawer
    :open="mobileDrawerOpen"
    :dark="dark"
    @close="mobileDrawerOpen = false"
    @toggle-dark="toggleDark"
  />

  <div
    v-if="mobileSearchOpen"
    id="header-search-dialog"
    ref="mobileSearchDialog"
    class="fixed inset-0 z-[80] overflow-y-auto bg-[var(--surface-raised)] px-4 pb-8 pt-[calc(12px+env(safe-area-inset-top))] text-[var(--text)]"
    role="dialog"
    aria-modal="true"
    :aria-label="t('header.searchDialog')"
    @keydown="trapSearchDialogFocus"
  >
    <div class="mx-auto flex max-w-[720px] items-center gap-3">
      <HeaderSearch mode="overlay" @close="closeMobileSearch" />
      <button
        type="button"
        class="grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-[var(--cream)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
        :aria-label="t('common.close')"
        :title="t('common.close')"
        @click="closeMobileSearch"
      >
        <Icon name="heroicons:x-mark" class="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  </div>

  <UiDrawer id="cart-drawer" :open="cart.open" :title="t('cart.title')" side="right" @close="cart.open = false">
    <div v-if="cart.items.length" class="grid gap-4">
      <p class="text-sm text-[var(--text-muted)]">{{ cart.count }} {{ t('cart.items') }}</p>
      <div
        v-for="item in cart.items"
        :key="item.book.id"
        class="grid grid-cols-[64px_1fr] gap-3 border-b border-[var(--border)] pb-4"
      >
        <img
          :src="item.book.coverUrl ?? ''"
          :alt="locale === 'km' ? item.book.title_km : item.book.title_en"
          width="64"
          height="96"
          class="h-24 w-16 rounded object-cover"
        />
        <div class="min-w-0">
          <NuxtLink
            :to="`/books/${item.book.slug}`"
            class="line-clamp-2 font-serif text-sm"
            @click="cart.open = false"
          >
            {{ locale === 'km' ? item.book.title_km : item.book.title_en }}
          </NuxtLink>
          <p class="mt-1 text-xs text-[var(--text-muted)]">
            {{ locale === 'km' ? item.book.author_km : item.book.author_en }}
          </p>
          <p class="mt-2 text-sm font-bold">{{ money.format(item.book.price_usd * item.quantity) }}</p>
          <div class="mt-2 flex items-center gap-2">
            <button
              type="button"
              class="grid h-8 w-8 place-items-center rounded border border-[var(--border)]"
              :aria-label="t('cart.quantity')"
              @click="cart.setQuantity(item.book.id, item.quantity - 1)"
            >
              −
            </button>
            <span class="min-w-6 text-center text-sm">{{ item.quantity }}</span>
            <button
              type="button"
              class="grid h-8 w-8 place-items-center rounded border border-[var(--border)]"
              :aria-label="t('cart.quantity')"
              @click="cart.setQuantity(item.book.id, item.quantity + 1)"
            >
              +
            </button>
            <button
              type="button"
              class="ml-auto text-xs text-[var(--error)]"
              :aria-label="t('cart.removeItem', { title: locale === 'km' ? item.book.title_km : item.book.title_en })"
              @click="cart.remove(item.book.id)"
            >
              {{ t('cart.remove') }}
            </button>
          </div>
        </div>
      </div>
      <div>
        <div class="h-2 overflow-hidden rounded-full bg-[var(--cream)]">
          <div
            class="h-full rounded-full bg-[var(--gold)]"
            :style="{ width: `${Math.min(100, (cart.subtotalUsd / 25) * 100)}%` }"
          />
        </div>
        <p class="mt-2 text-xs text-[var(--text-muted)]">
          {{
            cart.freeShippingRemainingUsd > 0
              ? t('cart.freeShipping', { amount: money.usd(cart.freeShippingRemainingUsd) })
              : t('cart.freeShippingReached')
          }}
        </p>
      </div>
      <label class="sr-only" for="drawer-coupon">{{ t('cart.coupon') }}</label>
      <div class="flex gap-2">
        <input
          id="drawer-coupon"
          type="text"
          :placeholder="t('cart.coupon')"
          class="h-11 min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-sm"
        />
        <button type="button" class="h-11 rounded-lg border border-[var(--border)] px-4 text-sm font-bold">
          {{ t('cart.apply') }}
        </button>
      </div>
      <div class="flex items-end justify-between">
        <span class="text-sm">{{ t('cart.subtotal') }}</span>
        <div class="text-right">
          <strong class="block">{{ money.format(cart.subtotalUsd) }}</strong>
          <span class="text-xs text-[var(--text-muted)]">
            {{ money.currency.value === 'USD' ? money.khr(cart.subtotalUsd) : money.usd(cart.subtotalUsd) }}
          </span>
        </div>
      </div>
      <NuxtLink
        to="/cart"
        class="flex h-11 items-center justify-center rounded-full border border-[var(--primary)] text-sm font-bold"
        @click="cart.open = false"
      >
        {{ t('cart.viewCart') }}
      </NuxtLink>
      <NuxtLink
        to="/checkout"
        class="flex h-11 items-center justify-center rounded-full bg-[var(--primary)] text-sm font-bold text-white"
        @click="cart.open = false"
      >
        {{ t('cart.checkout') }}
      </NuxtLink>
    </div>
    <div v-else class="grid place-items-center py-16 text-center">
      <Icon name="heroicons:shopping-bag" class="h-12 w-12 text-[var(--text-muted)]" aria-hidden="true" />
      <p class="mt-4 font-serif text-lg">{{ t('cart.empty') }}</p>
      <NuxtLink
        to="/books"
        class="mt-5 rounded-full bg-[var(--primary)] px-5 py-3 text-sm font-bold text-white"
        @click="cart.open = false"
      >
        {{ t('cart.browse') }}
      </NuxtLink>
    </div>
  </UiDrawer>

  <nav
    class="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-[var(--border)] bg-[var(--surface)] px-2 py-2 pb-[calc(.5rem+env(safe-area-inset-bottom))] md:hidden"
    :aria-label="t('header.mobileNavigation')"
  >
    <NuxtLink to="/" class="grid min-h-11 place-items-center gap-1 rounded-md text-[10px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]">
      <Icon name="heroicons:home" class="h-5 w-5" aria-hidden="true" />
      {{ t('header.home') }}
    </NuxtLink>
    <NuxtLink to="/categories" class="grid min-h-11 place-items-center gap-1 rounded-md text-[10px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]">
      <Icon name="heroicons:squares-2x2" class="h-5 w-5" aria-hidden="true" />
      {{ t('header.categories') }}
    </NuxtLink>
    <NuxtLink to="/search" class="grid min-h-11 place-items-center gap-1 rounded-md text-[10px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]">
      <Icon name="heroicons:magnifying-glass" class="h-5 w-5" aria-hidden="true" />
      {{ t('header.search') }}
    </NuxtLink>
    <button
      type="button"
      class="relative grid min-h-11 place-items-center gap-1 rounded-md text-[10px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
      aria-controls="cart-drawer"
      :aria-expanded="cart.open"
      :aria-label="t('header.cartAction', { count: cart.count })"
      @click="cart.open = true"
    >
      <Icon name="heroicons:shopping-bag" class="h-5 w-5" aria-hidden="true" />
      <span
        v-if="cart.count"
        class="absolute right-[calc(50%-18px)] top-0 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[var(--gold)] px-1 text-[10px] font-bold tabular-nums text-[#21180d]"
        aria-hidden="true"
      >{{ countBadge(cart.count) }}</span>
      {{ t('header.cart') }}
    </button>
    <NuxtLink to="/account" class="grid min-h-11 place-items-center gap-1 rounded-md text-[10px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]">
      <Icon name="heroicons:user-circle" class="h-5 w-5" aria-hidden="true" />
      {{ t('header.account') }}
    </NuxtLink>
  </nav>

</template>
