<script setup lang="ts">
import { mockBooks } from '~/lib/mock/books'
const { t, locale } = useI18n()
const authors = computed(() => mockBooks.filter((book,index,array) => array.findIndex((item) => item.author_en === book.author_en) === index))
useHead({ title: `${t('pages.authors')} | ${t('app.name')}` })
</script>
<template>
  <div class="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
    <h1 class="font-serif text-4xl">{{ t('pages.authors') }}</h1>
    <div class="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
      <NuxtLink v-for="author in authors" :key="author.author_en"
        :to="`/authors/${author.author_en.toLowerCase().replace(/[^a-z0-9]+/g,'-')}`"
        class="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <p class="font-serif text-lg">{{ locale === 'km' ? author.author_km : author.author_en }}</p>
      </NuxtLink>
    </div>
  </div>
</template>
