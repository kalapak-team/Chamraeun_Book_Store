export type AdminRole = 'admin' | 'staff'
export type AdminCurrency = 'USD' | 'KHR'
export type OrderStatus = 'pending' | 'paid' | 'packed' | 'shipped' | 'delivered' | 'cancelled' | 'refunded'
export type BookStatus = 'draft' | 'published'
export type LocalizedText = { en: string; km: string }

export interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
  meta: {
    page: number
    perPage: number
    total: number
  }
  errors: Record<string, string[]>
}

export interface AdminBook {
  id: string
  sku: string
  isbn: string
  title: LocalizedText
  description: LocalizedText
  authorIds: string[]
  publisherId: string
  categoryIds: string[]
  priceUsdCents: number
  compareAtUsdCents: number | null
  costUsdCents: number
  stock: number
  lowStockThreshold: number
  pages: number
  language: 'en' | 'km' | 'multi'
  format: 'paperback' | 'hardcover' | 'ebook'
  publishedAt: string
  coverColor: string
  coverImage?: string
  gallery?: string[]
  status: BookStatus
  featured: boolean
  staffPick: boolean
  sold: number
  seoTitle: LocalizedText
  seoDescription: LocalizedText
}

export interface AdminAuthor {
  id: string
  name: LocalizedText
  email: string
  country: string
  bookCount: number
  photo?: string
}

export interface AdminPublisher {
  id: string
  name: LocalizedText
  email: string
  country: string
  bookCount: number
}

export interface AdminCategory {
  id: string
  name: LocalizedText
  parentId: string | null
  icon: string
  order: number
  bookCount: number
}

export interface AdminCustomer {
  id: string
  name: string
  email: string
  phone: string
  joinedAt: string
  ordersCount: number
  spentUsdCents: number
  blocked: boolean
  addresses: Array<{ label: string; line: string; city: string; phone: string }>
}

export interface AdminOrderItem {
  bookId: string
  quantity: number
  unitPriceUsdCents: number
}

export interface AdminOrder {
  id: string
  number: string
  customerId: string
  placedAt: string
  status: OrderStatus
  paymentMethod: 'cod' | 'bank' | 'khqr' | 'stripe'
  paymentStatus: 'unpaid' | 'paid' | 'refunded'
  items: AdminOrderItem[]
  shippingFeeUsdCents: number
  discountUsdCents: number
  note: string
  history: Array<{ status: OrderStatus; at: string; actor: string }>
  shippingAddress: { recipient: string; phone: string; line: string; city: string }
  billingAddress: { recipient: string; phone: string; line: string; city: string }
}

export interface AdminCoupon {
  id: string
  code: string
  kind: 'percent' | 'fixed'
  value: number
  minOrderUsdCents: number
  usageLimit: number
  used: number
  startsAt: string
  endsAt: string
  active: boolean
}

export interface AdminReview {
  id: string
  bookId: string
  customerId: string
  rating: number
  title: string
  body: string
  verified: boolean
  status: 'pending' | 'approved' | 'hidden'
  createdAt: string
}

export interface AdminBanner {
  id: string
  title: LocalizedText
  image?: string
  position: 'hero' | 'sidebar' | 'footer'
  link: string
  startsAt: string
  endsAt: string
  active: boolean
  color: string
}

export interface AdminNewsletterSubscriber {
  id: string
  email: string
  joinedAt: string
  locale: 'en' | 'km'
  active: boolean
}

export interface AdminUser {
  id: string
  name: string
  email: string
  role: AdminRole
  joinedAt: string
  active: boolean
}

export interface AdminAuditLog {
  id: string
  actor: string
  action: string
  entity: string
  entityId: string
  at: string
  details: string
}

export interface AdminMockData {
  profile: {
    id: string
    name: string
    email: string
    role: AdminRole
    language: 'en' | 'km'
    avatar: string
  }
  settings: {
    storeName: LocalizedText
    exchangeRate: number
    currency: AdminCurrency
    phone: string
    email: string
    telegram: string
    address: LocalizedText
    hours: LocalizedText
    shippingFeeUsdCents: number
    freeShippingUsdCents: number
    payments: { khqr: boolean; aba: boolean; cod: boolean }
    notificationEmail: string
    promoEndDate: string
    shippingZones: Array<{ name: LocalizedText; feeUsdCents: number }>
    social: { facebook: string; instagram: string; website: string }
    seo: { title: LocalizedText; description: LocalizedText }
    orderEmailTemplate: LocalizedText
    languages: Array<'en' | 'km'>
    notifications: { orderUpdates: boolean; lowStock: boolean; promotions: boolean }
  }
  books: AdminBook[]
  authors: AdminAuthor[]
  publishers: AdminPublisher[]
  categories: AdminCategory[]
  customers: AdminCustomer[]
  orders: AdminOrder[]
  coupons: AdminCoupon[]
  reviews: AdminReview[]
  banners: AdminBanner[]
  newsletter: AdminNewsletterSubscriber[]
  users: AdminUser[]
  audit: AdminAuditLog[]
}

const english = (en: string, km: string): LocalizedText => ({ en, km })

const seedData: AdminMockData = {
  profile: {
    id: 'user-admin-1',
    name: 'Sokha Chan',
    email: 'admin@chamraeun.test',
    role: 'admin',
    language: 'en',
    avatar: '',
  },
  settings: {
    storeName: english('Chamraeun Book Store', 'ហាងលក់សៀវភៅ ចម្រើន'),
    exchangeRate: 4100,
    currency: 'USD',
    phone: '+855 23 456 789',
    email: 'hello@chamraeunbookstore.com',
    telegram: 'https://t.me/chamraeunbookstore',
    address: english('No. 123, Central Market, Phnom Penh', 'លេខ 123 ផ្សារកណ្ដាល ភ្នំពេញ'),
    hours: english('Mon–Sun: 8:00 AM–8:00 PM', 'ចន្ទ–អាទិត្យ៖ 8:00 ព្រឹក–8:00 ល្ងាច'),
    shippingFeeUsdCents: 250,
    freeShippingUsdCents: 2500,
    payments: { khqr: true, aba: true, cod: true },
    notificationEmail: 'admin@chamraeun.test',
    promoEndDate: '2026-12-31',
    shippingZones: [
      { name: english('Phnom Penh', 'ភ្នំពេញ'), feeUsdCents: 150 },
      { name: english('Outside Phnom Penh', 'ក្រៅក្រុងភ្នំពេញ'), feeUsdCents: 300 },
    ],
    social: { facebook: 'https://facebook.com/chamraeunbookstore', instagram: '', website: 'https://chamraeunbookstore.com' },
    seo: {
      title: english('Chamraeun Book Store', 'ហាងលក់សៀវភៅ ចម្រើន'),
      description: english('Books and stories for every reader.', 'សៀវភៅ និងរឿងរ៉ាវសម្រាប់អ្នកអានគ្រប់រូប។'),
    },
    orderEmailTemplate: english('Thank you for your order. We will update you when it ships.', 'សូមអរគុណសម្រាប់ការបញ្ជាទិញ។ យើងនឹងជូនដំណឹងពេលបានដឹកចេញ។'),
    languages: ['en', 'km'],
    notifications: { orderUpdates: true, lowStock: true, promotions: false },
  },
  books: [
    { id: 'book-001', sku: 'CB-001', isbn: '978-9924-00-001-1', title: english('The River of Stories', 'ទន្លេនៃរឿងរ៉ាវ'), description: english('A literary journey along the Mekong.', 'ដំណើរអក្សរសាស្ត្រតាមដងទន្លេមេគង្គ។'), authorIds: ['author-001'], publisherId: 'publisher-001', categoryIds: ['category-001'], priceUsdCents: 1850, compareAtUsdCents: 2200, costUsdCents: 950, stock: 8, lowStockThreshold: 10, pages: 284, language: 'en', format: 'paperback', publishedAt: '2026-03-10', coverColor: '#80513a', status: 'published', featured: true, staffPick: true, sold: 128, seoTitle: english('The River of Stories | Chamraeun', 'ទន្លេនៃរឿងរ៉ាវ | ចម្រើន'), seoDescription: english('Discover a moving story from Cambodia.', 'ស្វែងរករឿងរ៉ាវដ៏កក់ក្តៅពីកម្ពុជា។') },
    { id: 'book-002', sku: 'CB-002', isbn: '978-9924-00-002-8', title: english('Little Phnom Penh', 'ភ្នំពេញតូចរបស់ខ្ញុំ'), description: english('A picture book about the city we call home.', 'សៀវភៅរូបភាពអំពីទីក្រុងដែលយើងហៅថាផ្ទះ។'), authorIds: ['author-002'], publisherId: 'publisher-001', categoryIds: ['category-002'], priceUsdCents: 1250, compareAtUsdCents: null, costUsdCents: 620, stock: 42, lowStockThreshold: 8, pages: 36, language: 'multi', format: 'hardcover', publishedAt: '2026-05-22', coverColor: '#bc8e46', status: 'published', featured: true, staffPick: false, sold: 216, seoTitle: english('Little Phnom Penh | Chamraeun', 'ភ្នំពេញតូចរបស់ខ្ញុំ | ចម្រើន'), seoDescription: english('A joyful illustrated trip through Phnom Penh.', 'ដំណើរកម្សាន្តដ៏រីករាយតាមរូបភាពក្នុងភ្នំពេញ។') },
    { id: 'book-003', sku: 'CB-003', isbn: '978-9924-00-003-5', title: english('Khmer Folktales Retold', 'រឿងព្រេងខ្មែររៀបរាប់ឡើងវិញ'), description: english('Classic Khmer folk stories for a new generation.', 'រឿងព្រេងខ្មែរបុរាណសម្រាប់អ្នកអានជំនាន់ថ្មី។'), authorIds: ['author-003'], publisherId: 'publisher-002', categoryIds: ['category-001', 'category-002'], priceUsdCents: 1590, compareAtUsdCents: null, costUsdCents: 780, stock: 4, lowStockThreshold: 12, pages: 196, language: 'km', format: 'paperback', publishedAt: '2026-01-14', coverColor: '#637b6a', status: 'published', featured: false, staffPick: true, sold: 94, seoTitle: english('Khmer Folktales Retold | Chamraeun', 'រឿងព្រេងខ្មែរ | ចម្រើន'), seoDescription: english('Timeless folk tales in a fresh new edition.', 'រឿងព្រេងដ៏មានតម្លៃក្នុងសៀវភៅបោះពុម្ពថ្មី។') },
    { id: 'book-004', sku: 'CB-004', isbn: '978-9924-00-004-2', title: english('A Quiet Season', 'រដូវកាលដ៏ស្ងប់ស្ងាត់'), description: english('A contemplative collection of poems.', 'កម្រងកំណាព្យសម្រាប់ការពិចារណាដ៏ស្ងប់។'), authorIds: ['author-001'], publisherId: 'publisher-002', categoryIds: ['category-003'], priceUsdCents: 1380, compareAtUsdCents: null, costUsdCents: 650, stock: 0, lowStockThreshold: 8, pages: 128, language: 'en', format: 'paperback', publishedAt: '2025-11-02', coverColor: '#586782', status: 'draft', featured: false, staffPick: false, sold: 37, seoTitle: english('A Quiet Season | Chamraeun', 'រដូវកាលដ៏ស្ងប់ស្ងាត់ | ចម្រើន'), seoDescription: english('Poems about home, memory, and renewal.', 'កំណាព្យអំពីផ្ទះ ការចងចាំ និងការចាប់ផ្តើមថ្មី។') },
    { id: 'book-005', sku: 'CB-005', isbn: '978-9924-00-005-9', title: english('The Art of Small Steps', 'សិល្បៈនៃជំហានតូចៗ'), description: english('Practical reflections for building steady habits.', 'គំនិតអនុវត្តសម្រាប់បង្កើតទម្លាប់ល្អជាបន្តបន្ទាប់។'), authorIds: ['author-002'], publisherId: 'publisher-001', categoryIds: ['category-004'], priceUsdCents: 1690, compareAtUsdCents: null, costUsdCents: 820, stock: 23, lowStockThreshold: 7, pages: 212, language: 'multi', format: 'paperback', publishedAt: '2026-06-01', coverColor: '#8c7049', status: 'published', featured: false, staffPick: false, sold: 72, seoTitle: english('The Art of Small Steps | Chamraeun', 'សិល្បៈនៃជំហានតូចៗ | ចម្រើន'), seoDescription: english('Make meaningful progress one small habit at a time.', 'រីកចម្រើនតាមរយៈទម្លាប់តូចៗដែលមានន័យ។') },
    { id: 'book-006', sku: 'CB-006', isbn: '978-9924-00-006-6', title: english('Markets of Cambodia', 'ផ្សារនៃកម្ពុជា'), description: english('Stories, recipes, and people from local markets.', 'រឿងរ៉ាវ ម្ហូបអាហារ និងមនុស្សនៅតាមផ្សារក្នុងស្រុក។'), authorIds: ['author-003'], publisherId: 'publisher-001', categoryIds: ['category-005'], priceUsdCents: 2450, compareAtUsdCents: 2800, costUsdCents: 1350, stock: 15, lowStockThreshold: 6, pages: 320, language: 'en', format: 'hardcover', publishedAt: '2026-02-17', coverColor: '#a65e42', status: 'published', featured: true, staffPick: false, sold: 61, seoTitle: english('Markets of Cambodia | Chamraeun', 'ផ្សារនៃកម្ពុជា | ចម្រើន'), seoDescription: english('Explore Cambodian market culture through food and stories.', 'ស្វែងយល់ពីវប្បធម៌ផ្សារខ្មែរតាមរយៈម្ហូប និងរឿងរ៉ាវ។') },
  ],
  authors: [
    { id: 'author-001', name: english('Sopheap Nhem', 'នឹម សុភាព'), email: 'sopheap@example.com', country: 'Cambodia', bookCount: 2 },
    { id: 'author-002', name: english('Malis Chea', 'ជា ម៉ាលីស'), email: 'malis@example.com', country: 'Cambodia', bookCount: 2 },
    { id: 'author-003', name: english('Dara Vann', 'វណ្ណ ដារ៉ា'), email: 'dara@example.com', country: 'Cambodia', bookCount: 2 },
  ],
  publishers: [
    { id: 'publisher-001', name: english('Mekong House Press', 'គ្រឹះស្ថានបោះពុម្ព មេគង្គ'), email: 'hello@mekonghouse.test', country: 'Cambodia', bookCount: 4 },
    { id: 'publisher-002', name: english('Lotus Leaf Editions', 'គ្រឹះស្ថានបោះពុម្ព ស្លឹកឈូក'), email: 'contact@lotusleaf.test', country: 'Cambodia', bookCount: 2 },
  ],
  categories: [
    { id: 'category-001', name: english('Fiction', 'ប្រលោមលោក'), parentId: null, icon: 'heroicons:book-open', order: 0, bookCount: 2 },
    { id: 'category-002', name: english('Children', 'កុមារ'), parentId: null, icon: 'heroicons:face-smile', order: 1, bookCount: 2 },
    { id: 'category-003', name: english('Poetry', 'កំណាព្យ'), parentId: null, icon: 'heroicons:sparkles', order: 2, bookCount: 1 },
    { id: 'category-004', name: english('Personal growth', 'ការអភិវឌ្ឍខ្លួន'), parentId: null, icon: 'heroicons:light-bulb', order: 3, bookCount: 1 },
    { id: 'category-005', name: english('Culture & travel', 'វប្បធម៌ និងទេសចរណ៍'), parentId: null, icon: 'heroicons:globe-asia-australia', order: 4, bookCount: 1 },
  ],
  customers: [
    { id: 'customer-001', name: 'Sokha Chan', email: 'sokha.chan@example.com', phone: '+855 12 345 678', joinedAt: '2025-11-10', ordersCount: 8, spentUsdCents: 18450, blocked: false, addresses: [{ label: 'Home', line: 'No. 18, Street 240', city: 'Daun Penh, Phnom Penh', phone: '+855 12 345 678' }] },
    { id: 'customer-002', name: 'Malis Chea', email: 'malis.chea@example.com', phone: '+855 96 234 5678', joinedAt: '2026-01-22', ordersCount: 5, spentUsdCents: 12980, blocked: false, addresses: [{ label: 'Home', line: 'Street 51, BKK1', city: 'Chamkar Mon, Phnom Penh', phone: '+855 96 234 5678' }] },
    { id: 'customer-003', name: 'Dara Vann', email: 'dara.vann@example.com', phone: '+855 88 765 4321', joinedAt: '2026-03-04', ordersCount: 3, spentUsdCents: 7640, blocked: false, addresses: [{ label: 'Home', line: 'Street 6', city: 'Siem Reap', phone: '+855 88 765 4321' }] },
    { id: 'customer-004', name: 'Nita Sok', email: 'nita.sok@example.com', phone: '+855 12 987 654', joinedAt: '2026-04-19', ordersCount: 1, spentUsdCents: 2975, blocked: true, addresses: [] },
  ],
  orders: [
    { id: 'order-1048', number: 'CBS-2026-1048', customerId: 'customer-001', placedAt: '2026-12-12T09:30:00Z', status: 'shipped', paymentMethod: 'khqr', paymentStatus: 'paid', items: [{ bookId: 'book-001', quantity: 1, unitPriceUsdCents: 1850 }, { bookId: 'book-002', quantity: 1, unitPriceUsdCents: 1250 }], shippingFeeUsdCents: 250, discountUsdCents: 375, note: 'Please call on arrival.', history: [{ status: 'pending', at: '2026-12-12T09:30:00Z', actor: 'System' }, { status: 'paid', at: '2026-12-12T09:42:00Z', actor: 'Sokha Chan' }, { status: 'packed', at: '2026-12-12T13:10:00Z', actor: 'Admin' }, { status: 'shipped', at: '2026-12-12T14:30:00Z', actor: 'Admin' }], shippingAddress: { recipient: 'Sokha Chan', phone: '+855 12 345 678', line: 'No. 18, Street 240', city: 'Daun Penh, Phnom Penh' }, billingAddress: { recipient: 'Sokha Chan', phone: '+855 12 345 678', line: 'No. 18, Street 240', city: 'Daun Penh, Phnom Penh' } },
    { id: 'order-1039', number: 'CBS-2026-1039', customerId: 'customer-002', placedAt: '2026-11-28T15:15:00Z', status: 'paid', paymentMethod: 'cod', paymentStatus: 'paid', items: [{ bookId: 'book-002', quantity: 2, unitPriceUsdCents: 1250 }], shippingFeeUsdCents: 250, discountUsdCents: 0, note: '', history: [{ status: 'pending', at: '2026-11-28T15:15:00Z', actor: 'System' }, { status: 'paid', at: '2026-11-28T15:40:00Z', actor: 'Admin' }], shippingAddress: { recipient: 'Malis Chea', phone: '+855 96 234 5678', line: 'Street 51, BKK1', city: 'Chamkar Mon, Phnom Penh' }, billingAddress: { recipient: 'Malis Chea', phone: '+855 96 234 5678', line: 'Street 51, BKK1', city: 'Chamkar Mon, Phnom Penh' } },
    { id: 'order-1024', number: 'CBS-2026-1024', customerId: 'customer-003', placedAt: '2026-11-12T10:00:00Z', status: 'delivered', paymentMethod: 'bank', paymentStatus: 'paid', items: [{ bookId: 'book-006', quantity: 1, unitPriceUsdCents: 2450 }], shippingFeeUsdCents: 250, discountUsdCents: 0, note: '', history: [{ status: 'pending', at: '2026-11-12T10:00:00Z', actor: 'System' }, { status: 'delivered', at: '2026-11-15T11:00:00Z', actor: 'Courier' }], shippingAddress: { recipient: 'Dara Vann', phone: '+855 88 765 4321', line: 'Street 6', city: 'Siem Reap' }, billingAddress: { recipient: 'Dara Vann', phone: '+855 88 765 4321', line: 'Street 6', city: 'Siem Reap' } },
    { id: 'order-1016', number: 'CBS-2026-1016', customerId: 'customer-001', placedAt: '2026-10-24T11:20:00Z', status: 'delivered', paymentMethod: 'khqr', paymentStatus: 'paid', items: [{ bookId: 'book-003', quantity: 2, unitPriceUsdCents: 1590 }], shippingFeeUsdCents: 250, discountUsdCents: 0, note: '', history: [{ status: 'pending', at: '2026-10-24T11:20:00Z', actor: 'System' }, { status: 'delivered', at: '2026-10-27T16:30:00Z', actor: 'Courier' }], shippingAddress: { recipient: 'Sokha Chan', phone: '+855 12 345 678', line: 'No. 18, Street 240', city: 'Daun Penh, Phnom Penh' }, billingAddress: { recipient: 'Sokha Chan', phone: '+855 12 345 678', line: 'No. 18, Street 240', city: 'Daun Penh, Phnom Penh' } },
    { id: 'order-1009', number: 'CBS-2026-1009', customerId: 'customer-004', placedAt: '2026-10-03T08:00:00Z', status: 'cancelled', paymentMethod: 'cod', paymentStatus: 'unpaid', items: [{ bookId: 'book-005', quantity: 1, unitPriceUsdCents: 1690 }], shippingFeeUsdCents: 250, discountUsdCents: 0, note: '', history: [{ status: 'pending', at: '2026-10-03T08:00:00Z', actor: 'System' }, { status: 'cancelled', at: '2026-10-03T09:10:00Z', actor: 'Customer' }], shippingAddress: { recipient: 'Nita Sok', phone: '+855 12 987 654', line: 'Street 5', city: 'Phnom Penh' }, billingAddress: { recipient: 'Nita Sok', phone: '+855 12 987 654', line: 'Street 5', city: 'Phnom Penh' } },
    { id: 'order-1001', number: 'CBS-2026-1001', customerId: 'customer-002', placedAt: '2026-09-20T14:00:00Z', status: 'refunded', paymentMethod: 'stripe', paymentStatus: 'refunded', items: [{ bookId: 'book-004', quantity: 1, unitPriceUsdCents: 1380 }], shippingFeeUsdCents: 250, discountUsdCents: 0, note: '', history: [{ status: 'pending', at: '2026-09-20T14:00:00Z', actor: 'System' }, { status: 'refunded', at: '2026-09-22T10:00:00Z', actor: 'Admin' }], shippingAddress: { recipient: 'Malis Chea', phone: '+855 96 234 5678', line: 'Street 51, BKK1', city: 'Chamkar Mon, Phnom Penh' }, billingAddress: { recipient: 'Malis Chea', phone: '+855 96 234 5678', line: 'Street 51, BKK1', city: 'Chamkar Mon, Phnom Penh' } },
  ],
  coupons: [
    { id: 'coupon-001', code: 'WELCOME10', kind: 'percent', value: 10, minOrderUsdCents: 1500, usageLimit: 500, used: 172, startsAt: '2026-01-01', endsAt: '2026-12-31', active: true },
    { id: 'coupon-002', code: 'READMORE5', kind: 'fixed', value: 500, minOrderUsdCents: 2500, usageLimit: 200, used: 81, startsAt: '2026-05-01', endsAt: '2026-12-31', active: true },
    { id: 'coupon-003', code: 'KHMERBOOKS', kind: 'percent', value: 15, minOrderUsdCents: 3000, usageLimit: 100, used: 100, startsAt: '2026-02-01', endsAt: '2026-10-31', active: false },
  ],
  reviews: [
    { id: 'review-001', bookId: 'book-001', customerId: 'customer-001', rating: 5, title: 'A beautiful read', body: 'A thoughtful story with a strong sense of place.', verified: true, status: 'pending', createdAt: '2026-12-11T10:20:00Z' },
    { id: 'review-002', bookId: 'book-002', customerId: 'customer-002', rating: 4, title: 'My child loved it', body: 'The illustrations made our city feel magical.', verified: true, status: 'approved', createdAt: '2026-12-09T08:45:00Z' },
    { id: 'review-003', bookId: 'book-003', customerId: 'customer-003', rating: 5, title: 'Wonderful retelling', body: 'Classic tales with a lovely new voice.', verified: false, status: 'hidden', createdAt: '2026-12-06T16:00:00Z' },
  ],
  banners: [
    { id: 'banner-001', title: english('Stories for every season', 'រឿងរ៉ាវសម្រាប់គ្រប់រដូវកាល'), position: 'hero', link: '/books', startsAt: '2026-11-01', endsAt: '2026-12-31', active: true, color: '#5a3a22' },
    { id: 'banner-002', title: english('Discover Khmer voices', 'ស្វែងរកសំឡេងអ្នកនិពន្ធខ្មែរ'), position: 'sidebar', link: '/categories/fiction', startsAt: '2026-09-01', endsAt: '2027-01-31', active: true, color: '#637b6a' },
    { id: 'banner-003', title: english('Gifts for young readers', 'អំណោយសម្រាប់អ្នកអានវ័យក្មេង'), position: 'footer', link: '/categories/children', startsAt: '2026-10-01', endsAt: '2026-11-30', active: false, color: '#bc8e46' },
  ],
  newsletter: [
    { id: 'subscriber-001', email: 'reader.one@example.com', joinedAt: '2026-12-10', locale: 'en', active: true },
    { id: 'subscriber-002', email: 'reader.two@example.com', joinedAt: '2026-12-09', locale: 'km', active: true },
    { id: 'subscriber-003', email: 'reader.three@example.com', joinedAt: '2026-12-05', locale: 'en', active: false },
    { id: 'subscriber-004', email: 'reader.four@example.com', joinedAt: '2026-11-28', locale: 'km', active: true },
  ],
  users: [
    { id: 'user-admin-1', name: 'Sokha Chan', email: 'admin@chamraeun.test', role: 'admin', joinedAt: '2025-10-01', active: true },
    { id: 'user-staff-1', name: 'Malis Chea', email: 'malis.staff@example.com', role: 'staff', joinedAt: '2026-01-15', active: true },
    { id: 'user-staff-2', name: 'Dara Vann', email: 'dara.staff@example.com', role: 'staff', joinedAt: '2026-03-02', active: true },
  ],
  audit: [
    { id: 'audit-001', actor: 'Sokha Chan', action: 'book.updated', entity: 'Book', entityId: 'book-001', at: '2026-12-12T08:30:00Z', details: 'Updated price and featured flag.' },
    { id: 'audit-002', actor: 'Malis Chea', action: 'order.status_changed', entity: 'Order', entityId: 'order-1048', at: '2026-12-11T08:30:00Z', details: 'Status changed from packed to shipped.' },
    { id: 'audit-003', actor: 'Sokha Chan', action: 'coupon.created', entity: 'Coupon', entityId: 'coupon-003', at: '2026-12-09T11:00:00Z', details: 'Created KHMERBOOKS promotion.' },
  ],
}

export const getOrderTotalUsdCents = (order: AdminOrder) =>
  order.items.reduce((sum, item) => sum + item.unitPriceUsdCents * item.quantity, 0)
  + order.shippingFeeUsdCents
  - order.discountUsdCents

export const useAdminMock = () => {
  const response = useState<ApiResponse<AdminMockData>>('admin-api-mock-response', () => ({
    success: true,
    message: 'ok',
    data: structuredClone(seedData),
    meta: { page: 1, perPage: 20, total: 0 },
    errors: {},
  }))

  const data = computed(() => response.value.data)
  const pendingOrders = computed(() => data.value.orders.filter((order) => order.status === 'pending').length)
  const lowStockBooks = computed(() => data.value.books.filter((book) => book.stock <= book.lowStockThreshold))

  return { response, data, pendingOrders, lowStockBooks }
}
