export type CurrencyCode = 'USD' | 'KHR'

export const useUiStore = defineStore('ui', () => {
  const persistedCurrency = useCookie<CurrencyCode>('chamraeun-currency', {
    default: () => 'USD',
    sameSite: 'lax',
  })
  const currency = ref<CurrencyCode>(persistedCurrency.value === 'KHR' ? 'KHR' : 'USD')

  const setCurrency = (value: CurrencyCode) => {
    currency.value = value
    persistedCurrency.value = value
  }

  watch(currency, (value) => {
    persistedCurrency.value = value
  })

  return { currency, setCurrency }
})
