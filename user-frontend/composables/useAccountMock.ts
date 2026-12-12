import { mockBooks } from '~/lib/mock/books'
import type { ApiResponse, Book } from '~/lib/mock/types'

export type AccountOrderStatus =
  | 'pending'
  | 'paid'
  | 'packed'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'refunded'

export interface AccountOrderItem {
  book: Book
  quantity: number
}

export interface AccountOrder {
  id: string
  number: string
  placedAt: string
  status: AccountOrderStatus
  paymentMethod: 'cod' | 'bank' | 'khqr'
  items: AccountOrderItem[]
  subtotalUsd: number
  shippingUsd: number
  totalUsd: number
}

export interface AccountAddress {
  id: string
  label: string
  recipient: string
  phone: string
  street: string
  district: string
  province: string
  isDefault: boolean
}

export interface AccountReview {
  id: string
  bookId: string
  rating: number
  createdAt: string
  messageKey: string
  editedMessage?: string
}

export interface AccountMockState {
  profile: {
    name: string
    email: string
    phone: string
    memberSince: string
    avatarUrl: string
    preferredLanguage: 'en' | 'km'
  }
  orders: AccountOrder[]
  addresses: AccountAddress[]
  reviews: AccountReview[]
  wishlistIds: string[]
  notifications: {
    orderUpdates: boolean
    promotions: boolean
    newsletter: boolean
  }
  activeSessions: { id: string; deviceKey: string; locationKey: string; lastActiveAt: string; current: boolean }[]
}

const bookById = (id: string): Book => {
  const book = mockBooks.find((item) => item.id === id)
  if (!book) throw new Error(`Account mock references missing book ${id}`)
  return book
}

const order = (
  id: string,
  number: string,
  placedAt: string,
  status: AccountOrderStatus,
  bookIds: string[],
  quantities: number[],
  paymentMethod: AccountOrder['paymentMethod'],
): AccountOrder => {
  const items = bookIds.map((bookId, index) => ({ book: bookById(bookId), quantity: quantities[index] ?? 1 }))
  const subtotalUsd = items.reduce((total, item) => total + item.book.price_usd * item.quantity, 0)
  const shippingUsd = subtotalUsd >= 25 ? 0 : 2.5
  return {
    id,
    number,
    placedAt,
    status,
    paymentMethod,
    items,
    subtotalUsd,
    shippingUsd,
    totalUsd: subtotalUsd + shippingUsd,
  }
}

const createAccountMockState = (): AccountMockState => ({
  profile: {
    name: 'Sokha Chan',
    email: 'sokha.chan@example.com',
    phone: '+85512345678',
    memberSince: '2024-05-18',
    avatarUrl: '',
    preferredLanguage: 'en',
  },
  orders: [
    order('ord-1048', 'CBS-2026-1048', '2026-12-10', 'shipped', ['1', '3'], [1, 1], 'khqr'),
    order('ord-1039', 'CBS-2026-1039', '2026-11-28', 'paid', ['4', '7'], [1, 1], 'bank'),
    order('ord-1024', 'CBS-2026-1024', '2026-11-12', 'delivered', ['5'], [1], 'cod'),
    order('ord-1016', 'CBS-2026-1016', '2026-10-24', 'delivered', ['2', '6'], [1, 1], 'khqr'),
    order('ord-1009', 'CBS-2026-1009', '2026-10-03', 'cancelled', ['9'], [1], 'cod'),
    order('ord-0991', 'CBS-2026-0991', '2026-09-11', 'refunded', ['10'], [1], 'bank'),
    order('ord-0978', 'CBS-2026-0978', '2026-08-22', 'pending', ['11', '12'], [1, 1], 'cod'),
  ],
  addresses: [
    {
      id: 'addr-home',
      label: 'home',
      recipient: 'Sokha Chan',
      phone: '+85512345678',
      street: 'No. 18, Street 240',
      district: 'Daun Penh',
      province: 'Phnom Penh',
      isDefault: true,
    },
    {
      id: 'addr-work',
      label: 'work',
      recipient: 'Sokha Chan',
      phone: '+85512345678',
      street: 'No. 52, Street 315',
      district: 'Tuol Kouk',
      province: 'Phnom Penh',
      isDefault: false,
    },
  ],
  reviews: [
    { id: 'review-1', bookId: '1', rating: 5, createdAt: '2026-10-01', messageKey: 'reviewOne' },
    { id: 'review-2', bookId: '3', rating: 4, createdAt: '2026-08-14', messageKey: 'reviewTwo' },
  ],
  wishlistIds: ['2', '4', '7', '10'],
  notifications: { orderUpdates: true, promotions: false, newsletter: true },
  activeSessions: [
    { id: 'session-current', deviceKey: 'desktopSession', locationKey: 'phnomPenh', lastActiveAt: '2026-12-12', current: true },
    { id: 'session-mobile', deviceKey: 'mobileSession', locationKey: 'phnomPenh', lastActiveAt: '2026-12-09', current: false },
  ],
})

const createAccountResponse = (): ApiResponse<AccountMockState> => ({
  success: true,
  message: 'Account data retrieved successfully',
  data: createAccountMockState(),
  meta: { page: 1, perPage: 1, total: 1, totalPages: 1 },
  errors: [],
})

export const useAccountMock = () => {
  const response = useState<ApiResponse<AccountMockState>>('account-mock-response', createAccountResponse)
  return computed(() => response.value.data)
}
