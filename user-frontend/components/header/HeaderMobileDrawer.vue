<script setup lang="ts">
import { getCategoryName, mockCategories } from '~/lib/mock/categories'

const props = defineProps<{ open: boolean; dark: boolean }>()
const emit = defineEmits<{ close: []; toggleDark: [] }>()
const { locale, t } = useI18n()
const route = useRoute()
const account = useAccountMock()
const authenticated = useCookie<boolean>('chamraeun-authenticated', { default: () => false })
const role = useCookie<string | null>('chamraeun-role', { default: () => null })

const parentCategories = computed(() => mockCategories.filter((category) => !category.parent_slug))
const initials = computed(() =>
  account.value.profile.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join(''),
)
const navigation = [
  { to: '/books', label: 'header.books', icon: 'heroicons:book-open' },
  { to: '/books?sort=newest', label: 'header.newArrivals', icon: 'heroicons:sparkles' },
  { to: '/books?sort=bestseller', label: 'header.bestsellers', icon: 'heroicons:fire' },
  { to: '/deals', label: 'header.deals', icon: 'heroicons:tag' },
  { to: '/about', label: 'pages.about', icon: 'heroicons:information-circle' },
  { to: '/contact', label: 'pages.contact', icon: 'heroicons:envelope' },
]

watch(
  () => route.fullPath,
  () => {
    if (props.open) emit('close')
  },
)

const logout = async () => {
  authenticated.value = false
  role.value = null
  emit('close')
  await navigateTo('/login')
}
</script>

<template>
  <UiDrawer id="mobile-navigation-drawer" :open="open" :title="t('header.menu')" side="left" @close="emit('close')">
    <div class="grid gap-6">
      <HeaderSearch mode="drawer" />

      <section class="rounded-2xl border border-[var(--border)] bg-[var(--page-bg)] p-4">
        <div v-if="authenticated" class="flex items-center gap-3">
          <div
            class="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full bg-[var(--cream)] font-semibold text-[var(--primary)]"
          >
            <img
              v-if="account.profile.avatarUrl"
              :src="account.profile.avatarUrl"
              :alt="t('account.avatarAlt')"
              width="44"
              height="44"
              class="h-full w-full object-cover"
            />
            <span v-else>{{ initials }}</span>
          </div>
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-semibold">{{ account.profile.name }}</p>
            <p class="truncate text-xs text-[var(--text-muted)]">{{ account.profile.email }}</p>
          </div>
          <NuxtLink
            to="/account"
            class="grid h-10 w-10 shrink-0 place-items-center rounded-full hover:bg-[var(--cream)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
            :aria-label="t('account.dashboard')"
          >
            <Icon name="heroicons:arrow-right" class="h-5 w-5" aria-hidden="true" />
          </NuxtLink>
        </div>
        <div v-else class="grid grid-cols-2 gap-2">
          <NuxtLink
            to="/login"
            class="flex min-h-11 items-center justify-center rounded-full border border-[var(--border)] px-3 text-sm font-semibold hover:bg-[var(--cream)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
          >
            {{ t('account.login') }}
          </NuxtLink>
          <NuxtLink
            to="/register"
            class="flex min-h-11 items-center justify-center rounded-full bg-[var(--primary)] px-3 text-sm font-semibold text-[var(--primary-foreground)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
          >
            {{ t('account.register') }}
          </NuxtLink>
        </div>
      </section>

      <section>
        <h2 class="mb-2 px-1 text-xs font-bold tracking-wide text-[var(--text-muted)]">
          {{ t('header.categories') }}
        </h2>
        <div class="grid gap-1">
          <details
            v-for="category in parentCategories"
            :key="category.slug"
            class="group rounded-xl border border-[var(--border)]"
          >
            <summary
              class="flex min-h-12 cursor-pointer list-none items-center gap-3 rounded-xl px-3 text-sm font-semibold hover:bg-[var(--cream)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)] [&::-webkit-details-marker]:hidden"
            >
              <Icon :name="category.icon" class="h-5 w-5 shrink-0 text-[var(--gold)]" aria-hidden="true" />
              <span class="min-w-0 flex-1">{{ getCategoryName(category, locale) }}</span>
              <Icon
                name="heroicons:chevron-down"
                class="h-4 w-4 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none"
                aria-hidden="true"
              />
            </summary>
            <div class="grid gap-1 px-3 pb-3 ps-11">
              <NuxtLink
                v-for="child in mockCategories.filter((item) => item.parent_slug === category.slug)"
                :key="child.slug"
                :to="`/categories/${child.slug}`"
                class="flex min-h-10 items-center rounded-lg px-2 text-sm text-[var(--text-muted)] hover:bg-[var(--cream)] hover:text-[var(--text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
              >
                {{ getCategoryName(child, locale) }}
              </NuxtLink>
              <NuxtLink
                :to="`/categories/${category.slug}`"
                class="flex min-h-10 items-center rounded-lg px-2 text-sm font-semibold text-[var(--primary)] hover:bg-[var(--cream)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
              >
                {{ t('categoriesPage.viewAllCategories') }}
              </NuxtLink>
            </div>
          </details>
          <NuxtLink
            to="/categories"
            class="flex min-h-11 items-center justify-between rounded-xl px-3 text-sm font-semibold text-[var(--primary)] hover:bg-[var(--cream)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
          >
            {{ t('categoriesPage.viewAllCategories') }}
            <Icon name="heroicons:arrow-right" class="h-4 w-4" aria-hidden="true" />
          </NuxtLink>
        </div>
      </section>

      <nav class="grid gap-1 border-t border-[var(--border)] pt-3" :aria-label="t('header.menu')">
        <NuxtLink
          v-for="item in navigation"
          :key="item.to"
          :to="item.to"
          class="flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium hover:bg-[var(--cream)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
        >
          <Icon :name="item.icon" class="h-5 w-5 text-[var(--text-muted)]" aria-hidden="true" />
          {{ t(item.label) }}
        </NuxtLink>
      </nav>

      <div class="border-t border-[var(--border)] pt-4">
        <HeaderPreferences :dark="dark" @toggle-dark="emit('toggleDark')" />
      </div>

      <button
        v-if="authenticated"
        type="button"
        class="flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium text-[var(--text-muted)] hover:bg-[var(--cream)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
        @click="logout"
      >
        <Icon name="heroicons:arrow-left-on-rectangle" class="h-5 w-5" aria-hidden="true" />
        {{ t('account.logout') }}
      </button>
    </div>
  </UiDrawer>
</template>
