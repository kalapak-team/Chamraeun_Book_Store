export const useHeaderSearch = () => {
  const query = useState<string>('header-search-query', () => '')
  const recentSearches = useCookie<string[]>('chamraeun-recent-searches', {
    default: () => [],
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 90,
  })

  if (!Array.isArray(recentSearches.value)) recentSearches.value = []

  const rememberSearch = (search: string) => {
    const value = search.trim()
    if (!value) return

    const key = value.normalize('NFC').toLocaleLowerCase()
    const existing = recentSearches.value.filter(
      (item) => item.normalize('NFC').toLocaleLowerCase() !== key,
    )
    recentSearches.value = [value, ...existing].slice(0, 5)
  }

  const clearRecentSearches = () => {
    recentSearches.value = []
  }

  return { query, recentSearches, rememberSearch, clearRecentSearches }
}
