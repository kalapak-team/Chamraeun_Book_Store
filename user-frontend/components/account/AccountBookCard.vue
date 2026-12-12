<script setup lang="ts">
import type { Book } from '~/lib/mock/types'

const props = defineProps<{
  book: Book
  action?: 'cart' | 'remove' | 'both'
}>()
const emit = defineEmits<{ cart: [book: Book]; remove: [book: Book] }>()
const { t, locale } = useI18n()
const money = useMoney()
const title = computed(() => locale.value === 'km' ? props.book.title_km : props.book.title_en)
const author = computed(() => locale.value === 'km' ? props.book.author_km : props.book.author_en)
const cartLabel = computed(() => t('account.moveToCart'))
const removeLabel = computed(() => t('account.removeFromWishlist'))
</script>

<template>
  <article class="group min-w-0">
    <NuxtLink
      :to="`/books/${book.slug}`"
      class="block overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--cream)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
      :aria-label="title"
    >
      <NuxtImg
        v-if="book.coverUrl"
        :src="book.coverUrl"
        :alt="t('account.bookCoverAlt', { title })"
        width="400"
        height="600"
        fit="cover"
        loading="lazy"
        class="aspect-[2/3] w-full object-cover transition-transform duration-150 group-hover:scale-[1.02]"
      />
      <div v-else class="grid aspect-[2/3] place-items-center p-4 text-center font-serif" :style="{ backgroundColor: book.coverColor }">
        {{ title }}
      </div>
    </NuxtLink>
    <h3 class="mt-3 line-clamp-2 min-h-12 font-serif text-base leading-6">{{ title }}</h3>
    <p class="mt-1 truncate text-sm text-[var(--text-muted)]">{{ author }}</p>
    <div class="mt-2 flex flex-wrap items-center justify-between gap-2">
      <span class="font-semibold">{{ money.format(book.price_usd) }}</span>
      <button
        v-if="action === 'cart' || action === 'both'"
        type="button"
        class="rounded-full border border-[var(--border)] px-3 py-2 text-xs font-semibold transition-colors duration-150 hover:bg-[var(--cream)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
        :aria-label="t('account.addBookToCart', { title })"
        @click="emit('cart', book)"
      >
        {{ cartLabel }}
      </button>
      <button
        v-if="action === 'remove' || action === 'both'"
        type="button"
        class="rounded-full border border-[var(--border)] px-3 py-2 text-xs font-semibold transition-colors duration-150 hover:bg-[var(--cream)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
        :aria-label="`${removeLabel}: ${title}`"
        @click="emit('remove', book)"
      >
        {{ removeLabel }}
      </button>
    </div>
  </article>
</template>
