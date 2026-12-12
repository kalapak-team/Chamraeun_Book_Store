<script setup lang="ts">
const { t, locale, setLocale } = useI18n()
const route = useRoute()
const admin = useAdminMock()
const ui = useAdminUiStore()
const authenticated = useCookie<boolean>('chamraeun-admin-authenticated', { default: () => false })
const role = useCookie<'admin' | 'staff'>('chamraeun-admin-role', { default: () => 'admin' })
const languageCookie = useCookie<'en' | 'km'>('chamraeun-admin-locale', { default: () => 'en', sameSite: 'lax' })
const notificationsOpen = ref(false)
const profileOpen = ref(false)

interface NavigationLink {
  to: string
  label: string
  icon: string
  badge?: number
}
interface NavigationGroup {
  label: string
  items: NavigationLink[]
}

const navigationGroups = computed<NavigationGroup[]>(() => [
  {
    label: t('navigation.groups.overview'),
    items: [{ to: '/', label: 'navigation.dashboard', icon: 'heroicons:squares-2x2' }],
  },
  {
    label: t('navigation.groups.catalog'),
    items: [
      { to: '/books', label: 'navigation.books', icon: 'heroicons:book-open' },
      { to: '/authors', label: 'navigation.authors', icon: 'heroicons:user-group' },
      { to: '/publishers', label: 'navigation.publishers', icon: 'heroicons:building-library' },
      { to: '/categories', label: 'navigation.categories', icon: 'heroicons:rectangle-stack' },
    ],
  },
  {
    label: t('navigation.groups.sales'),
    items: [
      { to: '/orders', label: 'navigation.orders', icon: 'heroicons:shopping-bag', badge: admin.pendingOrders.value },
      { to: '/customers', label: 'navigation.customers', icon: 'heroicons:users' },
      { to: '/coupons', label: 'navigation.coupons', icon: 'heroicons:ticket' },
      { to: '/reviews', label: 'navigation.reviews', icon: 'heroicons:star' },
    ],
  },
  {
    label: t('navigation.groups.marketing'),
    items: [
      { to: '/banners', label: 'navigation.banners', icon: 'heroicons:photo' },
      { to: '/newsletter', label: 'navigation.newsletter', icon: 'heroicons:envelope' },
    ],
  },
  {
    label: t('navigation.groups.system'),
    items: [
      { to: '/settings', label: 'navigation.settings', icon: 'heroicons:cog-6-tooth' },
      { to: '/users', label: 'navigation.users', icon: 'heroicons:shield-check' },
      { to: '/audit', label: 'navigation.audit', icon: 'heroicons:clipboard-document-list' },
    ],
  },
])
const visibleGroups = computed(() =>
  role.value === 'staff'
    ? navigationGroups.value.map((group) => ({
        ...group,
        items: group.items.filter((item) => !['/settings', '/users', '/audit'].includes(item.to)),
      })).filter((group) => group.items.length > 0)
    : navigationGroups.value,
)
const allNavigationItems = computed(() => visibleGroups.value.flatMap((group) => group.items.map((item) => ({ ...item, group: group.label }))))
const activeItem = computed(() => allNavigationItems.value
  .filter((item) => route.path === item.to || (item.to !== '/' && route.path.startsWith(`${item.to}/`)))
  .sort((a, b) => b.to.length - a.to.length)[0])
const pageTitle = computed(() => activeItem.value ? t(activeItem.value.label) : t('common.notFound'))
const commandItems = computed(() => [
  ...allNavigationItems.value.map((item) => ({
    id: item.to,
    label: t(item.label),
    type: t('palette.page'),
    icon: item.icon,
  })),
  ...admin.data.value.books.map((book) => ({
    id: `/books/${book.id}`,
    label: locale.value === 'km' ? book.title.km : book.title.en,
    type: t('palette.book'),
    icon: 'heroicons:book-open',
  })),
  ...admin.data.value.orders.map((order) => ({
    id: `/orders/${order.id}`,
    label: order.number,
    type: t('palette.order'),
    icon: 'heroicons:shopping-bag',
  })),
  ...admin.data.value.customers.map((customer) => ({
    id: `/customers/${customer.id}`,
    label: customer.name,
    type: t('palette.customer'),
    icon: 'heroicons:user',
  })),
])
const notifications = computed(() => [
  ...admin.data.value.orders.filter((order) => order.status === 'pending').slice(0, 3).map((order) => ({
    id: `order-${order.id}`,
    icon: 'heroicons:shopping-bag',
    label: t('header.newOrder', { number: order.number }),
    href: `/orders/${order.id}`,
  })),
  ...admin.lowStockBooks.value.slice(0, 3).map((book) => ({
    id: `stock-${book.id}`,
    icon: 'heroicons:exclamation-triangle',
    label: t('header.bookLowStock', { title: locale.value === 'km' ? book.title.km : book.title.en }),
    href: `/books/${book.id}`,
  })),
])
const breadcrumbs = computed(() => [
  { label: t('header.home'), to: '/' },
  ...(activeItem.value && activeItem.value.to !== '/'
    ? [{ label: activeItem.value.group, to: '' }, { label: pageTitle.value, to: activeItem.value.to }]
    : []),
])
const initials = computed(() => admin.data.value.profile.name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part.charAt(0)).join(''))

const openSearch = () => {
  ui.commandPaletteOpen = true
}
const chooseCommand = (item: { id: string }) => {
  ui.commandPaletteOpen = false
  navigateTo(item.id)
}
const toggleSidebar = () => {
  if (import.meta.client && window.innerWidth < 1024) ui.mobileMenuOpen = !ui.mobileMenuOpen
  else ui.toggleSidebar()
}
const toggleLanguage = () => {
  const next = locale.value === 'en' ? 'km' : 'en'
  languageCookie.value = next
  setLocale(next)
}
const signOut = async () => {
  authenticated.value = false
  role.value = 'admin'
  await navigateTo('/login')
}
const isActive = (path: string) => path === '/' ? route.path === '/' : route.path === path || route.path.startsWith(`${path}/`)
const navigateFromNotification = (href: string) => {
  notificationsOpen.value = false
  navigateTo(href)
}

const onKeydown = (event: KeyboardEvent) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    openSearch()
  } else if (event.key === 'Escape') {
    ui.mobileMenuOpen = false
    ui.commandPaletteOpen = false
    notificationsOpen.value = false
    profileOpen.value = false
  }
}

onMounted(() => {
  ui.darkMode = localStorage.getItem('chamraeun-admin-theme') === 'dark'
  document.documentElement.classList.toggle('dark', ui.darkMode)
  if (languageCookie.value !== locale.value) setLocale(languageCookie.value)
  window.addEventListener('keydown', onKeydown)
})
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
watch(() => route.fullPath, () => { ui.mobileMenuOpen = false })
</script>

<template>
  <div class="flex h-screen min-h-0 overflow-hidden bg-[var(--page-bg)] text-[var(--text)]">
    <div v-if="ui.mobileMenuOpen" class="fixed inset-0 z-40 bg-black/45 lg:hidden" @click="ui.mobileMenuOpen = false" />

    <aside
      class="fixed inset-y-0 left-0 z-50 flex h-screen shrink-0 flex-col border-r border-[var(--border)] bg-[var(--surface)] transition-[width,transform] duration-150 lg:static lg:z-auto lg:translate-x-0"
      :class="[
        ui.sidebarCollapsed ? 'lg:w-[72px]' : 'lg:w-[264px]',
        ui.mobileMenuOpen ? 'w-[264px] translate-x-0' : 'w-[264px] -translate-x-full lg:translate-x-0',
      ]"
    >
      <div class="flex h-16 shrink-0 items-center justify-between border-b border-[var(--border)] px-4">
        <NuxtLink to="/" class="flex min-w-0 items-center" @click="ui.mobileMenuOpen = false">
          <img
            src="/images/chamraeun-book-store-logo.png"
            :alt="t('app.name')"
            width="1536"
            height="1024"
            class="admin-brand-logo h-auto object-contain transition-all"
            :class="ui.sidebarCollapsed && !ui.mobileMenuOpen ? 'w-10 lg:w-12' : 'w-32'"
          >
        </NuxtLink>
        <button type="button" class="grid h-8 w-8 shrink-0 place-items-center rounded-lg hover:bg-[var(--cream)] lg:hidden" :aria-label="t('common.close')" @click="ui.mobileMenuOpen = false">
          <Icon name="heroicons:x-mark" class="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <nav class="min-h-0 flex-1 overflow-y-auto px-3 py-4" :aria-label="t('navigation.main')">
        <section v-for="group in visibleGroups" :key="group.label" class="mb-5">
          <h2 v-if="!ui.sidebarCollapsed || ui.mobileMenuOpen" class="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">
            {{ group.label }}
          </h2>
          <ul class="grid gap-1">
            <li v-for="item in group.items" :key="item.to">
              <NuxtLink
                :to="item.to"
                :aria-current="isActive(item.to) ? 'page' : undefined"
                class="group flex min-h-10 items-center gap-3 rounded-lg border-l-4 px-3 text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
                :class="[
                  isActive(item.to) ? 'border-l-[var(--gold)] bg-[var(--cream)] font-semibold text-[var(--primary)]' : 'border-l-transparent hover:bg-[var(--cream)]',
                  ui.sidebarCollapsed && !ui.mobileMenuOpen ? 'lg:justify-center lg:px-0' : '',
                ]"
                :title="ui.sidebarCollapsed && !ui.mobileMenuOpen ? t(item.label) : undefined"
                @click="ui.mobileMenuOpen = false"
              >
                <Icon :name="item.icon" class="h-5 w-5 shrink-0" aria-hidden="true" />
                <span v-if="!ui.sidebarCollapsed || ui.mobileMenuOpen" class="min-w-0 flex-1 truncate">{{ t(item.label) }}</span>
                <span v-if="item.badge && (!ui.sidebarCollapsed || ui.mobileMenuOpen)" class="min-w-5 rounded-full bg-[var(--gold)] px-1.5 py-0.5 text-center text-[10px] font-bold text-ink-950">{{ item.badge }}</span>
                <span v-else-if="item.badge && ui.sidebarCollapsed" class="absolute ml-5 -mt-5 h-2 w-2 rounded-full bg-[var(--gold)]" />
              </NuxtLink>
            </li>
          </ul>
        </section>
      </nav>

      <div class="shrink-0 border-t border-[var(--border)] p-3">
        <button type="button" class="flex min-h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium hover:bg-[var(--cream)]" :class="ui.sidebarCollapsed && !ui.mobileMenuOpen ? 'lg:justify-center lg:px-0' : ''" :title="ui.sidebarCollapsed && !ui.mobileMenuOpen ? t('navigation.profile') : undefined" @click="navigateTo('/profile')">
          <span class="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[var(--cream)] text-[10px] font-bold">{{ initials }}</span>
          <span v-if="!ui.sidebarCollapsed" class="min-w-0 truncate">{{ admin.data.value.profile.name }}</span>
        </button>
      </div>
    </aside>

    <div class="flex min-w-0 flex-1 flex-col">
      <header class="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-[var(--border)] bg-[var(--surface)]/95 px-4 backdrop-blur sm:px-6">
        <button type="button" class="grid h-9 w-9 shrink-0 place-items-center rounded-lg hover:bg-[var(--cream)]" :aria-label="ui.mobileMenuOpen ? t('common.close') : t('header.openMenu')" @click="toggleSidebar">
          <Icon :name="ui.mobileMenuOpen ? 'heroicons:x-mark' : 'heroicons:bars-3'" class="h-5 w-5" aria-hidden="true" />
        </button>
        <button type="button" class="hidden min-w-0 flex-1 items-center gap-2 text-left text-xs text-[var(--text-muted)] md:flex" :aria-label="t('header.search')" @click="openSearch">
          <span class="inline-flex h-9 min-w-0 max-w-xl flex-1 items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--page-bg)] px-3">
            <Icon name="heroicons:magnifying-glass" class="h-4 w-4 shrink-0" aria-hidden="true" />
            <span class="min-w-0 flex-1 truncate">{{ t('header.searchPlaceholder') }}</span>
            <kbd class="shrink-0 rounded border border-[var(--border)] px-1.5 py-0.5 text-[10px]">{{ t('header.keyboardShortcut') }}</kbd>
          </span>
        </button>
        <div class="min-w-0 flex-1 md:hidden">
          <nav class="flex min-w-0 items-center gap-1 truncate text-xs text-[var(--text-muted)]" :aria-label="t('header.breadcrumbs')">
            <NuxtLink to="/" class="shrink-0 hover:text-[var(--primary)]">{{ t('header.home') }}</NuxtLink>
            <Icon name="heroicons:chevron-right" class="h-3 w-3 shrink-0" aria-hidden="true" />
            <span class="truncate font-semibold text-[var(--text)]">{{ pageTitle }}</span>
          </nav>
        </div>
        <div class="ml-auto flex shrink-0 items-center gap-1">
          <button type="button" class="hidden h-9 items-center rounded-lg px-2 text-xs font-medium hover:bg-[var(--cream)] sm:flex" :aria-label="t('header.language')" @click="toggleLanguage">
            {{ locale === 'en' ? `${t('languages.english')} | ${t('languages.khmer')}` : `${t('languages.khmer')} | ${t('languages.english')}` }}
          </button>
          <button type="button" class="grid h-9 w-9 place-items-center rounded-lg hover:bg-[var(--cream)] sm:hidden" :aria-label="t('header.language')" @click="toggleLanguage">
            <Icon name="heroicons:language" class="h-5 w-5" aria-hidden="true" />
          </button>
          <button type="button" class="grid h-9 w-9 place-items-center rounded-lg hover:bg-[var(--cream)]" :aria-label="ui.darkMode ? t('header.lightMode') : t('header.darkMode')" @click="ui.toggleDarkMode">
            <Icon :name="ui.darkMode ? 'heroicons:sun' : 'heroicons:moon'" class="h-5 w-5" aria-hidden="true" />
          </button>
          <div class="relative">
            <button type="button" class="relative grid h-9 w-9 place-items-center rounded-lg hover:bg-[var(--cream)]" :aria-label="t('header.notifications')" :aria-expanded="notificationsOpen" @click="notificationsOpen = !notificationsOpen; profileOpen = false">
              <Icon name="heroicons:bell" class="h-5 w-5" aria-hidden="true" />
              <span v-if="notifications.length" class="absolute right-1 top-1 h-2 w-2 rounded-full bg-[var(--error)]" />
            </button>
            <section v-if="notificationsOpen" class="absolute right-0 top-full z-[var(--z-index-dropdown)] mt-2 w-[min(22rem,calc(100vw-2rem))] rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 shadow-lg">
              <h2 class="px-2 py-2 font-serif text-base font-semibold">{{ t('header.notifications') }}</h2>
              <ul v-if="notifications.length" class="grid gap-1">
                <li v-for="notification in notifications" :key="notification.id">
                  <button type="button" class="flex w-full items-start gap-3 rounded-lg p-2 text-left text-sm hover:bg-[var(--cream)]" @click="navigateFromNotification(notification.href)">
                    <Icon :name="notification.icon" class="mt-0.5 h-4 w-4 shrink-0 text-[var(--gold)]" aria-hidden="true" />
                    <span class="leading-5">{{ notification.label }}</span>
                  </button>
                </li>
              </ul>
              <p v-else class="px-2 py-4 text-sm text-[var(--text-muted)]">{{ t('header.noNotifications') }}</p>
            </section>
          </div>
          <div class="relative">
            <button type="button" class="flex h-9 items-center gap-2 rounded-lg px-2 hover:bg-[var(--cream)]" :aria-label="t('header.profileMenu')" :aria-expanded="profileOpen" @click="profileOpen = !profileOpen; notificationsOpen = false">
              <AdminAvatar :name="admin.data.value.profile.name" :src="admin.data.value.profile.avatar" size="sm" />
              <Icon name="heroicons:chevron-down" class="hidden h-3.5 w-3.5 sm:block" aria-hidden="true" />
            </button>
            <section v-if="profileOpen" class="absolute right-0 top-full z-[var(--z-index-dropdown)] mt-2 w-56 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-lg">
              <div class="border-b border-[var(--border)] px-3 py-2">
                <p class="truncate text-sm font-semibold">{{ admin.data.value.profile.name }}</p>
                <p class="truncate text-xs text-[var(--text-muted)]">{{ admin.data.value.profile.email }}</p>
                <AdminBadge class="mt-2" :label="t(`roles.${role}`)" tone="neutral" />
              </div>
              <NuxtLink to="/profile" class="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-[var(--cream)]" @click="profileOpen = false">
                <Icon name="heroicons:user-circle" class="h-4 w-4" aria-hidden="true" />{{ t('navigation.profile') }}
              </NuxtLink>
              <button type="button" class="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-[var(--error)] hover:bg-[var(--cream)]" @click="signOut">
                <Icon name="heroicons:arrow-left-on-rectangle" class="h-4 w-4" aria-hidden="true" />{{ t('auth.logout') }}
              </button>
            </section>
          </div>
        </div>
      </header>

      <main class="min-h-0 flex-1 overflow-y-auto">
        <div class="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">
          <nav class="mb-5 hidden items-center gap-2 text-xs text-[var(--text-muted)] md:flex" :aria-label="t('header.breadcrumbs')">
            <NuxtLink to="/" class="hover:text-[var(--primary)]">{{ t('header.home') }}</NuxtLink>
            <template v-for="(crumb, index) in breadcrumbs.slice(1)" :key="`${crumb.label}-${index}`">
              <Icon name="heroicons:chevron-right" class="h-3.5 w-3.5" aria-hidden="true" />
              <span v-if="!crumb.to || index < breadcrumbs.length - 2">{{ crumb.label }}</span>
              <NuxtLink v-else :to="crumb.to" class="font-semibold text-[var(--text)]">{{ crumb.label }}</NuxtLink>
            </template>
          </nav>
          <slot />
        </div>
      </main>
    </div>

    <AdminCommandPalette
      v-model="ui.commandPaletteOpen"
      :items="commandItems"
      @select="chooseCommand"
    />
    <AdminToast />
  </div>
</template>
