<script setup lang="ts">
import type { Book } from '~/lib/mock/types'

const props = defineProps<{
  book: Book
  quantity: number
  visible: boolean
}>()
const emit = defineEmits<{
  'update:quantity': [quantity: number]
  add: [quantity: number]
}>()
const { t } = useI18n()
const locale = useLocale()
const { format } = useMoney()
const title = computed(() => locale.value === 'km' ? props.book.title_km : props.book.title_en)
const maxQuantity = computed(() => Math.max(props.book.stock, 1))

function setQuantity(value: number) {
  emit('update:quantity', Math.max(1, Math.min(maxQuantity.value, value)))
}
</script>

<template>
  <Transition name="purchase-bar">
    <div
      v-if="visible"
      class="fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-30 border-t border-[var(--border)] bg-[var(--surface-raised)] px-3 py-2 shadow-[0_-8px_24px_rgba(0,0,0,.12)] lg:hidden"
    >
      <div class="mx-auto flex max-w-xl items-center gap-2">
        <div class="min-w-0 flex-1">
          <p class="truncate text-sm font-semibold text-[var(--text)]">{{ title }}</p>
          <p class="text-sm font-bold tabular-nums text-[var(--text)]">{{ format(book.price_usd) }}</p>
        </div>
        <div class="flex h-10 shrink-0 items-center rounded-full border border-[var(--border)]">
          <button
            type="button"
            class="grid h-9 w-8 place-items-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)] disabled:opacity-40"
            :aria-label="t('bookDetail.decreaseQuantity')"
            :disabled="quantity <= 1"
            @click="setQuantity(quantity - 1)"
          >
            <Icon name="heroicons:minus" class="h-4 w-4" />
          </button>
          <span class="min-w-6 text-center text-sm tabular-nums" aria-live="polite">{{ quantity }}</span>
          <button
            type="button"
            class="grid h-9 w-8 place-items-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)] disabled:opacity-40"
            :aria-label="t('bookDetail.increaseQuantity')"
            :disabled="quantity >= maxQuantity"
            @click="setQuantity(quantity + 1)"
          >
            <Icon name="heroicons:plus" class="h-4 w-4" />
          </button>
        </div>
        <button
          type="button"
          class="h-12 shrink-0 rounded-full bg-[var(--primary)] px-4 text-sm font-semibold text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)] disabled:cursor-not-allowed disabled:opacity-50"
          :disabled="!book.inStock"
          @click="emit('add', quantity)"
        >
          {{ t('book.addToCart') }}
        </button>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.purchase-bar-enter-active,
.purchase-bar-leave-active {
  transition: transform 150ms ease, opacity 150ms ease;
}

.purchase-bar-enter-from,
.purchase-bar-leave-to {
  opacity: 0;
  transform: translateY(0.5rem);
}

@media (prefers-reduced-motion: reduce) {
  .purchase-bar-enter-active,
  .purchase-bar-leave-active {
    transition: none;
  }
}
</style>
