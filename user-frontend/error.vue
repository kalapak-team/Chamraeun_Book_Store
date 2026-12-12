<script setup lang="ts">
import { mockBooks } from '~/lib/mock/books'
const props = defineProps<{ error: { statusCode?: number } }>()
const { t, locale } = useI18n()
const query = ref('')
const categories = [
  { slug:'khmer-literature', en:'Khmer Literature', km:'អក្សរសាស្ត្រខ្មែរ' },
  { slug:'fiction', en:'Fiction', km:'ប្រលោមលោក' },
]
</script>

<template>
  <main class="grid min-h-screen place-items-center bg-[var(--page-bg)] px-4 py-16 text-[var(--text)]">
    <section class="w-full max-w-2xl text-center">
      <p class="font-serif text-6xl text-[var(--gold)]">{{ props.error.statusCode ?? 500 }}</p>
      <h1 class="mt-4 font-serif text-4xl">{{ props.error.statusCode === 404 ? t('error.notFound') : t('error.title') }}</h1>
      <form class="mx-auto mt-8 flex max-w-lg gap-2" @submit.prevent="navigateTo({ path:'/search', query:{ q:query } })">
        <label class="sr-only" for="error-search">{{ t('error.searchPlaceholder') }}</label>
        <input id="error-search" v-model="query" type="search"
          class="h-12 min-w-0 flex-1 rounded-full border border-[var(--border)] bg-[var(--surface-raised)] px-5"
          :placeholder="t('error.searchPlaceholder')" />
        <button type="submit" class="h-12 rounded-full bg-[var(--primary)] px-5 text-sm font-bold text-white">
          {{ t('header.search') }}
        </button>
      </form>
      <NuxtLink to="/" class="mt-5 inline-flex h-12 items-center rounded-full border border-[var(--border)] px-5 text-sm font-bold">
        {{ t('error.backHome') }}
      </NuxtLink>
      <div class="mt-10 grid gap-6 text-left sm:grid-cols-2">
        <div>
          <h2 class="font-serif text-xl">{{ t('error.popular') }}</h2>
          <div class="mt-3 grid gap-2">
            <NuxtLink v-for="book in mockBooks.slice(0,4)" :key="book.id" :to="`/books/${book.slug}`" class="rounded-lg border border-[var(--border)] p-3 text-sm">
              {{ locale === 'km' ? book.title_km : book.title_en }}
            </NuxtLink>
          </div>
        </div>
        <div>
          <h2 class="font-serif text-xl">{{ t('error.categories') }}</h2>
          <div class="mt-3 grid gap-2">
            <NuxtLink v-for="category in categories" :key="category.slug" :to="`/categories/${category.slug}`" class="rounded-lg border border-[var(--border)] p-3 text-sm">
              {{ locale === 'km' ? category.km : category.en }}
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>
  </main>
</template>
