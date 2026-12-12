import type { Book } from '~/lib/mock/types'

export interface CartLine {
  book: Book
  quantity: number
}

export const useCartStore = defineStore('cart', () => {
  const persisted = useCookie<CartLine[]>('chamraeun-cart', {
    default: () => [],
    sameSite: 'lax',
  })
  const items = ref<CartLine[]>(persisted.value ?? [])
  const open = ref(false)

  const count = computed(() => items.value.reduce((total, item) => total + item.quantity, 0))
  const subtotalUsd = computed(() =>
    items.value.reduce((total, item) => total + item.book.price_usd * item.quantity, 0),
  )
  const freeShippingThresholdUsd = 25
  const freeShippingRemainingUsd = computed(() =>
    Math.max(0, freeShippingThresholdUsd - subtotalUsd.value),
  )

  const add = (book: Book, quantity = 1) => {
    if (!book.inStock) return 'outOfStock'
    const existing = items.value.find((item) => item.book.id === book.id)
    const currentQuantity = existing?.quantity ?? 0
    const nextQuantity = Math.min(book.stock, currentQuantity + quantity)
    if (nextQuantity === currentQuantity) return 'maximum'
    if (existing) existing.quantity = nextQuantity
    else items.value.push({ book, quantity: nextQuantity })
    open.value = true
    return 'added'
  }

  const setQuantity = (bookId: string, quantity: number) => {
    const item = items.value.find((line) => line.book.id === bookId)
    if (!item) return
    item.quantity = Math.max(1, Math.min(item.book.stock, quantity))
  }

  const remove = (bookId: string) => {
    items.value = items.value.filter((item) => item.book.id !== bookId)
  }

  const clear = () => {
    items.value = []
  }

  watch(items, (value) => {
    persisted.value = value
  }, { deep: true })

  return {
    items,
    open,
    count,
    subtotalUsd,
    freeShippingThresholdUsd,
    freeShippingRemainingUsd,
    add,
    setQuantity,
    remove,
    clear,
  }
})
