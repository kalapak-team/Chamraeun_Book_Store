export interface ApiMeta {
  page: number
  perPage: number
  total: number
  totalPages: number
}

export interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
  meta: ApiMeta
  errors: unknown[]
}

export interface Book {
  id: string
  slug: string
  title_en: string
  title_km: string
  author_en: string
  author_km: string
  isbn: string
  coverUrl: string | null
  price_usd: number
  compare_at_price_usd: number | null
  rating: number
  reviewCount: number
  category:
    | 'Khmer Literature'
    | 'Fiction'
    | 'Children'
    | 'Education'
    | 'Self-help'
    | 'Business'
    | 'History'
    | 'Comics'
  coverColor: string
  coverAccent: string
  badge: 'New' | 'Sale' | null
  inStock: boolean
  isBestseller: boolean
  isStaffPick: boolean
}
