<script setup lang="ts">
const { t } = useI18n()
const route = useRoute()
const account = useAccountMock()
const authenticated = useCookie<boolean>('chamraeun-authenticated', { default: () => false })
const role = useCookie<string | null>('chamraeun-role', { default: () => null })

const navigation = computed(() => [
  { to: '/account', label: 'account.dashboard', icon: 'heroicons:squares-2x2' },
  { to: '/account/orders', label: 'account.orders', icon: 'heroicons:shopping-bag' },
  { to: '/account/wishlist', label: 'account.wishlist', icon: 'heroicons:heart' },
  { to: '/account/addresses', label: 'account.addresses', icon: 'heroicons:map-pin' },
  { to: '/account/reviews', label: 'account.reviews', icon: 'heroicons:star' },
  { to: '/account/profile', label: 'account.profile', icon: 'heroicons:user' },
  { to: '/account/security', label: 'account.security', icon: 'heroicons:shield-check' },
  { to: '/account/notifications', label: 'account.notifications', icon: 'heroicons:bell' },
])

const pageLabel = computed(() => {
  if (route.path.startsWith('/account/orders/')) return t('account.orderDetails')
  const active = [...navigation.value].reverse().find((item) => route.path === item.to || route.path.startsWith(`${item.to}/`))
  return active ? t(active.label) : t('account.dashboard')
})
const initials = computed(() =>
  account.value.profile.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join(''),
)
const isActive = (path: string) => path === '/account' ? route.path === path : route.path === path || route.path.startsWith(`${path}/`)

const logout = async () => {
  authenticated.value = false
  role.value = null
  await navigateTo('/login')
}
</script>

<template>
  <div class="flex min-h-screen flex-col bg-[var(--page-bg)] text-[var(--text)]">
    <SiteHeader />
    <main class="flex-1">
      <div class="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <nav class="mb-5 flex items-center gap-2 text-sm text-[var(--text-muted)]" :aria-label="t('account.breadcrumbs')">
          <NuxtLink to="/" class="transition-colors hover:text-[var(--primary)]">{{ t('account.home') }}</NuxtLink>
          <span aria-hidden="true">›</span>
          <NuxtLink to="/account" class="transition-colors hover:text-[var(--primary)]">{{ t('account.account') }}</NuxtLink>
          <span aria-hidden="true">›</span>
          <span class="truncate font-medium text-[var(--text)]">{{ pageLabel }}</span>
        </nav>

        <div class="mb-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-sm lg:hidden">
          <div class="flex min-w-0 items-center gap-3">
            <div class="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full bg-[var(--cream)] font-semibold text-[var(--primary)]">
              <img v-if="account.profile.avatarUrl" :src="account.profile.avatarUrl" :alt="t('account.avatarAlt')" class="h-full w-full object-cover" />
              <span v-else>{{ initials }}</span>
            </div>
            <div class="min-w-0">
              <p class="truncate font-semibold">{{ account.profile.name }}</p>
              <p class="truncate text-sm text-[var(--text-muted)]">{{ account.profile.email }}</p>
            </div>
          </div>
          <nav class="mt-4 -mx-1 flex gap-2 overflow-x-auto px-1 pb-1" :aria-label="t('account.navigation')">
            <NuxtLink
              v-for="item in navigation"
              :key="item.to"
              :to="item.to"
              class="inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-2 text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
              :class="isActive(item.to) ? 'border-[var(--gold)] bg-[var(--cream)] font-semibold text-[var(--primary)]' : 'border-[var(--border)]'"
            >
              <Icon :name="item.icon" class="h-4 w-4" aria-hidden="true" />
              {{ t(item.label) }}
            </NuxtLink>
            <button
              type="button"
              class="inline-flex shrink-0 items-center gap-2 rounded-full border border-[var(--border)] px-3 py-2 text-sm transition-colors duration-150 hover:bg-[var(--cream)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
              @click="logout"
            >
              <Icon name="heroicons:arrow-left-on-rectangle" class="h-4 w-4" aria-hidden="true" />
              {{ t('account.logout') }}
            </button>
          </nav>
        </div>

        <div class="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-8">
          <aside class="hidden lg:block">
            <div class="sticky top-6 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
              <div class="flex items-center gap-3 border-b border-[var(--border)] p-5">
                <div class="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-full bg-[var(--cream)] text-lg font-semibold text-[var(--primary)]">
                  <img v-if="account.profile.avatarUrl" :src="account.profile.avatarUrl" :alt="t('account.avatarAlt')" class="h-full w-full object-cover" />
                  <span v-else>{{ initials }}</span>
                </div>
                <div class="min-w-0">
                  <p class="truncate font-semibold">{{ account.profile.name }}</p>
                  <p class="truncate text-xs text-[var(--text-muted)]">{{ account.profile.email }}</p>
                </div>
              </div>
              <nav class="grid gap-1 p-3" :aria-label="t('account.navigation')">
                <NuxtLink
                  v-for="item in navigation"
                  :key="item.to"
                  :to="item.to"
                  class="flex items-center gap-3 rounded-lg border-l-4 border-transparent px-3 py-3 text-sm transition-colors duration-150 hover:bg-[var(--cream)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
                  :class="isActive(item.to) ? 'border-l-[var(--gold)] bg-[var(--cream)] font-semibold text-[var(--primary)]' : ''"
                >
                  <Icon :name="item.icon" class="h-5 w-5 shrink-0" aria-hidden="true" />
                  {{ t(item.label) }}
                </NuxtLink>
                <button
                  type="button"
                  class="flex items-center gap-3 rounded-lg border-l-4 border-transparent px-3 py-3 text-left text-sm transition-colors duration-150 hover:bg-[var(--cream)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
                  @click="logout"
                >
                  <Icon name="heroicons:arrow-left-on-rectangle" class="h-5 w-5 shrink-0" aria-hidden="true" />
                  {{ t('account.logout') }}
                </button>
              </nav>
            </div>
          </aside>
          <section class="min-w-0">
            <slot />
          </section>
        </div>
      </div>
    </main>
    <SiteFooter />
    <CookieBanner />
  </div>
</template>
