import { defineStore } from 'pinia'

export const useAdminUiStore = defineStore('admin-ui', () => {
  const sidebarCollapsed = ref(false)
  const mobileMenuOpen = ref(false)
  const commandPaletteOpen = ref(false)
  const darkMode = ref(false)

  const toggleSidebar = () => {
    sidebarCollapsed.value = !sidebarCollapsed.value
  }
  const toggleDarkMode = () => {
    darkMode.value = !darkMode.value
    if (import.meta.client) {
      document.documentElement.classList.toggle('dark', darkMode.value)
      localStorage.setItem('chamraeun-admin-theme', darkMode.value ? 'dark' : 'light')
    }
  }

  return { sidebarCollapsed, mobileMenuOpen, commandPaletteOpen, darkMode, toggleSidebar, toggleDarkMode }
})
