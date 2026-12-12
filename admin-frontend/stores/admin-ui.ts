import { defineStore } from 'pinia'

type ThemePreference = 'light' | 'dark' | 'system'

export const useAdminUiStore = defineStore('admin-ui', () => {
  const sidebarCollapsed = ref(false)
  const mobileMenuOpen = ref(false)
  const commandPaletteOpen = ref(false)
  const darkMode = ref(false)
  const themePreference = ref<ThemePreference>('system')
  let systemThemeQuery: MediaQueryList | null = null

  const toggleSidebar = () => {
    sidebarCollapsed.value = !sidebarCollapsed.value
  }

  const applyTheme = () => {
    darkMode.value = themePreference.value === 'dark'
      || (themePreference.value === 'system' && Boolean(systemThemeQuery?.matches))
    if (import.meta.client) {
      document.documentElement.classList.toggle('dark', darkMode.value)
    }
  }

  const setTheme = (preference: ThemePreference) => {
    themePreference.value = preference
    if (import.meta.client) {
      localStorage.setItem('chamraeun-admin-theme', preference)
      applyTheme()
    }
  }

  const initializeTheme = () => {
    if (!import.meta.client) return
    const savedPreference = localStorage.getItem('chamraeun-admin-theme')
    themePreference.value = savedPreference === 'light' || savedPreference === 'dark' || savedPreference === 'system'
      ? savedPreference
      : 'system'
    systemThemeQuery?.removeEventListener('change', applyTheme)
    systemThemeQuery = window.matchMedia('(prefers-color-scheme: dark)')
    systemThemeQuery.addEventListener('change', applyTheme)
    applyTheme()
  }

  const disposeTheme = () => {
    systemThemeQuery?.removeEventListener('change', applyTheme)
    systemThemeQuery = null
  }

  return {
    sidebarCollapsed,
    mobileMenuOpen,
    commandPaletteOpen,
    darkMode,
    themePreference,
    toggleSidebar,
    setTheme,
    initializeTheme,
    disposeTheme,
  }
})
