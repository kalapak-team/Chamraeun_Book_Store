import type { AdminCurrency } from '~/composables/useAdminMock'

export const useAdminFormat = () => {
  const { locale } = useI18n()
  const { data } = useAdminMock()

  const formatMoney = (usdCents: number, currency: AdminCurrency = data.value.settings.currency) => {
    const language = locale.value === 'km' ? 'km-KH' : 'en-US'
    if (currency === 'KHR') {
      const riel = Math.round((usdCents / 100) * data.value.settings.exchangeRate)
      return `${new Intl.NumberFormat(language, { maximumFractionDigits: 0 }).format(riel)} ៛`
    }

    return new Intl.NumberFormat(language, {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(usdCents / 100)
  }

  const formatDualMoney = (usdCents: number) =>
    `${formatMoney(usdCents, 'USD')} · ${formatMoney(usdCents, 'KHR')}`

  const formatDate = (value: string, options: Intl.DateTimeFormatOptions = {}) =>
    new Intl.DateTimeFormat(locale.value === 'km' ? 'km-KH' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
      ...options,
    }).format(new Date(value.length === 10 ? `${value}T00:00:00Z` : value))

  const relativeTime = (value: string) => {
    const elapsedSeconds = Math.round((new Date(value).getTime() - Date.now()) / 1000)
    const units: Array<{ unit: Intl.RelativeTimeFormatUnit; seconds: number }> = [
      { unit: 'year', seconds: 31_536_000 },
      { unit: 'month', seconds: 2_592_000 },
      { unit: 'week', seconds: 604_800 },
      { unit: 'day', seconds: 86_400 },
      { unit: 'hour', seconds: 3_600 },
      { unit: 'minute', seconds: 60 },
    ]
    const relative = new Intl.RelativeTimeFormat(locale.value === 'km' ? 'km-KH' : 'en-US', { numeric: 'auto' })
    const unit = units.find((item) => Math.abs(elapsedSeconds) >= item.seconds)
    return unit ? relative.format(Math.round(elapsedSeconds / unit.seconds), unit.unit) : relative.format(0, 'second')
  }

  return { formatMoney, formatDualMoney, formatDate, relativeTime }
}
