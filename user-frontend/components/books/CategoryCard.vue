<script setup lang="ts">
import type { MockCategory } from '~/lib/mock/categories'
import { getCategoryName } from '~/lib/mock/categories'

const props = defineProps<{
  category?: MockCategory
  name?: string
  href?: string
  countLabel?: string
  iconName?: string
}>()

const { t, locale } = useI18n()
const categoryName = computed(() =>
  props.category ? getCategoryName(props.category, locale.value) : props.name ?? '',
)
const categoryHref = computed(() => props.category ? `/categories/${props.category.slug}` : props.href ?? '/categories')
const categoryIcon = computed(() => props.category?.icon ?? props.iconName ?? 'heroicons:book-open')
const categoryTint = computed(() => props.category?.tint ?? '#5A3A22')
const categoryCount = computed(() => {
  if (!props.category) return props.countLabel ?? ''
  return t(
    props.category.book_count === 1
      ? 'categoriesPage.categoryCountOne'
      : 'categoriesPage.categoryCountOther',
    { count: props.category.book_count },
  )
})
const categoryLabel = computed(() =>
  props.category
    ? t('categoriesPage.categoryCardAria', { title: categoryName.value, count: categoryCount.value })
    : `${categoryName.value}, ${categoryCount.value}`,
)
</script>

<template>
  <NuxtLink
    :to="categoryHref"
    :aria-label="categoryLabel"
    class="scroll-carousel__slide group relative isolate flex h-[204px] w-full flex-col justify-between overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-start shadow-[0_1px_2px_rgb(35_26_17_/_4%)] transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-[var(--gold)] hover:shadow-[0_10px_24px_rgb(35_26_17_/_12%)] focus-visible:-translate-y-0.5 focus-visible:border-[var(--gold)] focus-visible:shadow-[0_10px_24px_rgb(35_26_17_/_12%)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)] motion-reduce:transition-none motion-reduce:hover:transform-none motion-reduce:focus-visible:transform-none sm:p-5"
  >
    <span
      class="pointer-events-none absolute -right-7 -top-7 -z-10 h-24 w-24 rounded-full border-[10px] opacity-[0.055]"
      :style="{ borderColor: categoryTint }"
      aria-hidden="true"
    />
    <span
      class="grid h-14 w-14 shrink-0 place-items-center rounded-full text-white"
      :style="{ backgroundColor: categoryTint }"
      aria-hidden="true"
    >
      <Icon :name="categoryIcon" class="h-7 w-7" />
    </span>
    <span class="grid min-h-[72px] content-end gap-1">
      <strong class="line-clamp-2 min-h-[3.1em] font-serif text-lg leading-[1.55] text-[var(--text)]">
        {{ categoryName }}
      </strong>
      <span class="text-xs leading-relaxed text-[var(--text-muted)]">{{ categoryCount }}</span>
    </span>
    <Icon
      name="heroicons:arrow-right"
      class="absolute bottom-5 right-4 h-4 w-4 text-[var(--gold)] transition-transform duration-200 group-hover:translate-x-1 group-focus-visible:translate-x-1 motion-reduce:transition-none"
      aria-hidden="true"
    />
  </NuxtLink>
</template>
