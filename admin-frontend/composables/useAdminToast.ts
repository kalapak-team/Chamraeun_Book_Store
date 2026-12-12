export type AdminToastTone = 'success' | 'error' | 'info'
export interface AdminToastMessage {
  id: number
  message: string
  tone: AdminToastTone
}

export const useAdminToast = () => {
  const messages = useState<AdminToastMessage[]>('admin-toast-messages', () => [])
  const addToast = (message: string, tone: AdminToastTone = 'success') => {
    const id = Date.now() + Math.floor(Math.random() * 1000)
    messages.value = [...messages.value, { id, message, tone }]
    window.setTimeout(() => {
      messages.value = messages.value.filter((toast) => toast.id !== id)
    }, 3500)
  }
  const dismiss = (id: number) => {
    messages.value = messages.value.filter((toast) => toast.id !== id)
  }
  return { messages, addToast, dismiss }
}
