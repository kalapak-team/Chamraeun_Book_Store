export type AdminViewStatus = 'loading' | 'ready' | 'error'

export const useAdminViewState = () => {
  const status = ref<AdminViewStatus>('loading')
  const ready = () => {
    status.value = 'ready'
  }
  const fail = () => {
    status.value = 'error'
  }
  const retry = () => {
    status.value = 'loading'
    window.setTimeout(ready, 180)
  }

  onMounted(ready)

  return { status, fail, retry }
}
