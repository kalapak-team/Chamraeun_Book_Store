<script setup lang="ts">
import CategoryCard from '~/components/books/CategoryCard.vue'
import UiBreadcrumbs from '~/components/ui/UiBreadcrumbs.vue'
import UiEmptyState from '~/components/ui/UiEmptyState.vue'
import { categoryGroups, getCategoryName, mockCategories } from '~/lib/mock/categories'

const { t, locale } = useI18n()
const searchTerm = ref('')
const normalize = (value: string) => value.normalize('NFC').toLocaleLowerCase(locale.value)

const matchingCategories = computed(() => {
  const query = normalize(searchTerm.value.trim())
  if (!query) return mockCategories

  return mockCategories.filter((category) =>
    normalize(`${category.name_en} ${category.name_km}`).includes(query),
  )
})

const groupedCategories = computed(() =>
  categoryGroups
    .map((group) => {
      const categories = matchingCategories.value.filter((category) => category.group_slug === group.slug)
      return {
        ...group,
        categories,
        roots: categories.filter((category) => !category.parent_slug),
        subcategories: categories.filter((category) => category.parent_slug),
      }
    })
    .filter((group) => group.categories.length > 0),
)

const breadcrumbs = computed(() => [
  { label: t('header.home'), href: '/' },
  { label: t('pages.categories') },
])

useHead({
  title: `${t('pages.categories')} | ${t('app.name')}`,
  meta: [{ name: 'description', content: t('categoriesPage.description') }],
})
</script>

<template>
  <main class="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
    <UiBreadcrumbs :items="breadcrumbs" :label="t('account.breadcrumbs')" />

    <header class="mt-5 max-w-2xl">
      <h1 class="font-serif text-4xl text-[var(--text)] sm:text-5xl">
        {{ t('pages.categories') }}
      </h1>
      <p class="mt-3 text-base leading-7 text-[var(--text-muted)]">
        {{ t('categoriesPage.description') }}
      </p>
    </header>

    <div class="mt-8 max-w-xl">
      <label for="category-search" class="sr-only">{{ t('categoriesPage.searchLabel') }}</label>
      <div class="relative">
        <Icon
          name="heroicons:magnifying-glass"
          class="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--text-muted)]"
          aria-hidden="true"
        />
        <input
          id="category-search"
          v-model="searchTerm"
          type="search"
          autocomplete="off"
          class="h-12 w-full rounded-full border border-[var(--border)] bg-[var(--surface)] pl-12 pr-5 text-sm text-[var(--text)] outline-none transition focus:border-[var(--gold)] focus:ring-2 focus:ring-[var(--gold)]/25"
          :placeholder="t('categoriesPage.searchPlaceholder')"
        />
      </div>
    </div>

    <div v-if="mockCategories.length" class="mt-10 space-y-12">
      <section v-for="group in groupedCategories" :key="group.slug">
        <h2 class="mb-5 font-serif text-2xl text-[var(--text)] sm:text-3xl">
          {{ t(group.titleKey) }}
        </h2>
        <div v-if="group.roots.length" class="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
          <CategoryCard
            v-for="category in group.roots"
            :key="category.slug"
            :category="category"
            class="w-full"
          />
        </div>
        <nav
          v-if="group.subcategories.length"
          class="mt-4 flex flex-wrap gap-2"
          :aria-label="t('categoriesPage.subcategoriesLabel')"
        >
          <NuxtLink
            v-for="category in group.subcategories"
            :key="category.slug"
            :to="`/categories/${category.slug}`"
            class="inline-flex min-h-10 items-center rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm leading-relaxed text-[var(--text)] transition-colors hover:border-[var(--gold)] hover:bg-[var(--cream)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
          >
            {{ getCategoryName(category, locale) }}
          </NuxtLink>
        </nav>
      </section>
      <UiEmptyState
        v-if="searchTerm.trim() && !matchingCategories.length"
        :title="t('categoriesPage.empty')"
        :description="t('categoriesPage.description')"
      >
        <template #action>
          <button
            type="button"
            class="min-h-11 rounded-full border border-[var(--border)] px-5 text-sm font-semibold text-[var(--text)] transition-colors hover:border-[var(--gold)] hover:bg-[var(--cream)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
            @click="searchTerm = ''"
          >
            {{ t('categoriesPage.clearSearch') }}
          </button>
        </template>
      </UiEmptyState>
    </div>
    <UiEmptyState
      v-else
      class="mt-10"
      :title="t('pages.categories')"
      :description="t('categoriesPage.noCategories')"
    />
  </main>
</template>
