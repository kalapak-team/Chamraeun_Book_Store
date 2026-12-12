export default defineNuxtRouteMiddleware((to) => {
  const authenticated = useCookie<boolean>('chamraeun-authenticated', { default: () => false })
  if (!authenticated.value) {
    return navigateTo({ path: '/login', query: { redirect: to.fullPath } })
  }
})
