<script setup lang="ts">
import type { Book } from '~/lib/mock/types'
import BookPrice from '~/components/ui/BookPrice.vue'

const props = defineProps<{ book: Book | null }>()
const emit = defineEmits<{ close: []; add: [book: Book, quantity: number]; wishlist: [book: Book] }>()
const { locale, t } = useI18n()
const panel = ref<HTMLElement | null>(null)
const quantity = ref(1)
let previouslyFocused: HTMLElement | null = null

const close = () => emit('close')

const onKeydown = (event: KeyboardEvent) => {
  if (!props.book) return
  if (event.key === 'Escape') close()
  if (event.key !== 'Tab' || !panel.value) return
  const elements = Array.from(panel.value.querySelectorAll<HTMLElement>(
    'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
  ))
  if (!elements.length) return
  const first = elements[0]
  const last = elements[elements.length - 1]
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last?.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first?.focus()
  }
}

watch(() => props.book, async (book) => {
  if (book) {
    previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null
    quantity.value = 1
    await nextTick()
    panel.value?.querySelector<HTMLElement>('button, [href], input')?.focus()
    window.addEventListener('keydown', onKeydown)
  } else {
    window.removeEventListener('keydown', onKeydown)
    previouslyFocused?.focus()
  }
})

onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <Teleport to="body">
    <div v-if="book" class="fixed inset-0 z-[70] flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-4"
      role="presentation" @mousedown.self="close">
      <section ref="panel" role="dialog" aria-modal="true" :aria-label="t('book.quickView')"
        class="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-[var(--surface-raised)] p-5 shadow-2xl sm:max-w-2xl sm:rounded-2xl sm:p-6">
        <div class="flex items-start gap-5">
          <img v-if="book.coverUrl" :src="book.coverUrl"
            :alt="locale === 'km' ? book.title_km : book.title_en"
            width="160" height="240" class="hidden aspect-[2/3] w-40 rounded-lg object-cover sm:block" />
          <div class="min-w-0 flex-1">
            <div class="flex items-start justify-between gap-3">
              <p class="text-xs font-bold text-[var(--gold)]">{{ t('book.quickView') }}</p>
              <button type="button" class="grid h-10 w-10 shrink-0 place-items-center rounded-full hover:bg-[var(--cream)]"
                :aria-label="t('common.close')" @click="close">
                <Icon name="heroicons:x-mark" class="h-5 w-5" />
              </button>
            </div>
            <h2 class="mt-2 font-serif text-2xl sm:text-3xl">
              {{ locale === 'km' ? book.title_km : book.title_en }}
            </h2>
            <p class="mt-2 text-sm text-[var(--text-muted)]">
              {{ t('quickView.author') }}:
              {{ locale === 'km' ? book.author_km : book.author_en }}
            </p>
            <div class="mt-4"><BookPrice :price="book.price_usd" :compare-at="book.compare_at_price_usd" /></div>
            <p class="mt-3 text-sm"
              :class="book.inStock ? 'text-[var(--success)]' : 'text-[var(--warning)]'">
              {{ book.inStock ? t('quickView.stock') : t('quickView.preOrder') }}
            </p>
            <p class="mt-3 line-clamp-3 text-sm leading-7 text-[var(--text-muted)]">
              {{ locale === 'km' ? book.description_km : book.description_en }}
            </p>
            <div class="mt-5 flex items-center gap-3">
              <button type="button" class="grid h-11 w-11 place-items-center rounded border border-[var(--border)]"
                :aria-label="t('cart.quantity')" :disabled="quantity <= 1" @click="quantity = Math.max(1, quantity - 1)">−</button>
              <span class="min-w-8 text-center">{{ quantity }}</span>
              <button type="button" class="grid h-11 w-11 place-items-center rounded border border-[var(--border)]"
                :aria-label="t('cart.quantity')" :disabled="quantity >= book.stock" @click="quantity = Math.min(book.stock, quantity + 1)">+</button>
              <button type="button" class="ml-auto grid h-11 w-11 place-items-center rounded-full border border-[var(--border)]"
                :aria-label="t('book.addToWishlist')" @click="emit('wishlist', book)">
                <Icon name="heroicons:heart" class="h-5 w-5" />
              </button>
            </div>
            <button type="button" class="mt-4 flex h-12 w-full items-center justify-center rounded-full bg-[var(--primary)] text-sm font-bold text-white"
              :disabled="!book.inStock" @click="emit('add', book, quantity)">
              {{ book.inStock ? t('book.addToCart') : t('quickView.preOrder') }}
            </button>
            <NuxtLink :to="`/books/${book.slug}`" class="mt-4 block text-center text-sm font-bold text-[var(--primary)]"
              @click="close">{{ t('quickView.viewDetails') }}</NuxtLink>
          </div>
        </div>
      </section>
    </div>
  </Teleport>
</template>
