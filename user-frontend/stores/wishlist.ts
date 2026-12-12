import type { Book } from '~/lib/mock/types'

export const useWishlistStore = defineStore('wishlist', () => {
  const persisted = useCookie<string[]>('chamraeun-wishlist', {
    default: () => [],
    sameSite: 'lax',
  })
  const ids = ref<string[]>(persisted.value ?? [])

  const count = computed(() => ids.value.length)
  const toggle = (book: Book) => {
    ids.value = ids.value.includes(book.id)
      ? ids.value.filter((id) => id !== book.id)
      : [...ids.value, book.id]
  }
  const has = (bookId: string) => ids.value.includes(bookId)

  watch(ids, (value) => {
    persisted.value = value
  }, { deep: true })

  return { ids, count, toggle, has }
})
