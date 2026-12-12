export default defineNuxtRouteMiddleware((to) => {
  if (to.path !== '/account' && !to.path.startsWith('/account/')) return

  const authenticated = useCookie<boolean>('chamraeun-authenticated', { default: () => false })
  if (!authenticated.value) {
    return navigateTo({ path: '/login', query: { redirect: to.fullPath } })
  }
})
