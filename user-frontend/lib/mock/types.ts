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
  stock: number
  preOrder: boolean
  description_en: string
  description_km: string
  publishDate: string
  pages: number
  format: 'Paperback' | 'Hardcover' | 'Ebook'
  subtitle_en?: string
  subtitle_km?: string
  authors?: Array<{ name_en: string; name_km: string; slug: string }>
  publisher_en?: string
  publisher_km?: string
  language?: string
  published_at?: string
  gallery?: string[]
  dimensions?: string
  weight_kg?: number
  edition?: string
}
