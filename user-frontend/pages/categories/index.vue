<script setup lang="ts">
const { t, locale } = useI18n()
const categories = [
  ['khmer-literature','Khmer Literature','អក្សរសាស្ត្រខ្មែរ'],['fiction','Fiction','ប្រលោមលោក'],['children','Children','កុមារ'],
  ['education','Education','ការអប់រំ'],['self-help','Self-help','អភិវឌ្ឍខ្លួន'],['business','Business','ពាណិជ្ជកម្ម'],
  ['history','History','ប្រវត្តិសាស្ត្រ'],['comics','Comics','ប្រលោមកំប្លែង'],
] as const
useHead({ title: `${t('pages.categories')} | ${t('app.name')}` })
</script>
<template>
  <div class="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
    <h1 class="font-serif text-4xl">{{ t('pages.categories') }}</h1>
    <div class="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
      <NuxtLink v-for="[slug,en,km] in categories" :key="slug" :to="`/categories/${slug}`"
        class="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 font-serif text-lg hover:border-[var(--gold)]">
        {{ locale === 'km' ? km : en }}
      </NuxtLink>
    </div>
  </div>
</template>
