export const useMoney = () => {
  const config = useRuntimeConfig()
  const { locale } = useI18n()
  const ui = useUiStore()
  const exchangeRate = computed(() => Number(config.public.exchangeRate || 4100))

  const roundKhr = (usd: number) => {
    const khr = usd * exchangeRate.value
    return Math.round(khr / 100) * 100
  }

  const usd = (value: number) =>
    new Intl.NumberFormat(locale.value === 'km' ? 'km-KH' : 'en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value)

  const khr = (value: number) =>
    new Intl.NumberFormat(locale.value === 'km' ? 'km-KH' : 'en-US', {
      style: 'decimal',
      maximumFractionDigits: 0,
    }).format(roundKhr(value)).replace(/^/, '៛')

  const format = (usdValue: number) => ui.currency === 'KHR' ? khr(usdValue) : usd(usdValue)

  return { usd, khr, format, exchangeRate, currency: computed(() => ui.currency) }
}
