export default defineNuxtRouteMiddleware((to) => {
  if (to.path === '/login') return

  const authenticated = useCookie<boolean>('chamraeun-admin-authenticated', { default: () => false })
  if (!authenticated.value) {
    return navigateTo({ path: '/login', query: { redirect: to.fullPath } })
  }

  const role = useCookie<'admin' | 'staff'>('chamraeun-admin-role', { default: () => 'admin' })
  const restrictedPaths = ['/settings', '/users', '/audit']
  const restricted = restrictedPaths.some((path) => to.path === path || to.path.startsWith(`${path}/`))
  if (role.value === 'staff' && restricted) return navigateTo('/')
})
