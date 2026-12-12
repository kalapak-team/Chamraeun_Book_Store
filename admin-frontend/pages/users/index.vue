<script setup lang="ts">
import type { AdminRole, AdminUser } from '~/composables/useAdminMock'

interface UserForm {
  id: string
  name: string
  email: string
  role: AdminRole
  active: boolean
}

definePageMeta({ layout: 'default' })

const { t } = useI18n()
const admin = useAdminMock()
const { formatDate } = useAdminFormat()
const { addToast } = useAdminToast()
const view = useAdminViewState()
const modalOpen = ref(false)
const form = ref<UserForm | null>(null)
const error = ref('')
const roleOptions = computed(() => [
  { value: 'admin', label: t('users.roleAdmin') },
  { value: 'staff', label: t('users.roleStaff') },
])
const columns = computed(() => [
  { key: 'name', label: t('common.name'), sortable: true },
  { key: 'email', label: t('common.email'), sortable: true },
  { key: 'role', label: t('users.role'), sortable: true },
  { key: 'joined', label: t('common.date'), sortable: true },
  { key: 'status', label: t('common.status'), status: true },
])
const rows = computed(() => admin.data.value.users.map((user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: t(`roles.${user.role}`),
  joined: formatDate(user.joinedAt),
  status: user.active ? 'active' : 'inactive',
})))
const openInvite = () => {
  form.value = { id: '', name: '', email: '', role: 'staff', active: true }
  error.value = ''
  modalOpen.value = true
}
const openEdit = (id: string) => {
  const user = admin.data.value.users.find((item) => item.id === id)
  if (!user) return
  form.value = { id: user.id, name: user.name, email: user.email, role: user.role, active: user.active }
  error.value = ''
  modalOpen.value = true
}
const save = () => {
  if (!form.value) return
  if (!form.value.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.value.email)) {
    error.value = t('users.validation')
    return
  }
  const existing = admin.data.value.users.find((user) => user.id === form.value?.id)
  const user: AdminUser = {
    id: existing?.id ?? `user-${crypto.randomUUID()}`,
    name: form.value.name.trim(),
    email: form.value.email.trim(),
    role: form.value.role,
    joinedAt: existing?.joinedAt ?? new Date().toISOString().slice(0, 10),
    active: form.value.active,
  }
  if (existing) Object.assign(existing, user)
  else admin.data.value.users.unshift(user)
  modalOpen.value = false
  addToast(t(existing ? 'users.updated' : 'users.created'), 'success')
}
const toggleActive = (id: string) => {
  const user = admin.data.value.users.find((item) => item.id === id)
  if (user) user.active = !user.active
}

useHead(() => ({ title: `${t('navigation.users')} | ${t('app.name')}` }))
</script>

<template>
  <div>
    <AdminPageHeader :title="t('navigation.users')" :description="t('users.description')">
      <template #actions>
        <button type="button" class="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--primary-foreground)] hover:opacity-90" @click="openInvite">
          <Icon name="heroicons:user-plus" class="h-4 w-4" aria-hidden="true" />{{ t('users.invite') }}
        </button>
      </template>
    </AdminPageHeader>
    <AdminPageState :state="view.status" @retry="view.retry">
      <AdminDataTable :rows="rows" :columns="columns" :selectable="false" :empty-title="t('users.emptyTitle')" :empty-description="t('users.emptyDescription')">
        <template #actions="{ row }">
          <div class="flex justify-end gap-1">
            <button type="button" class="rounded-md px-2 py-1 text-xs font-semibold hover:bg-[var(--cream)]" @click="openEdit(row.id)">{{ t('common.edit') }}</button>
            <button type="button" class="rounded-md px-2 py-1 text-xs font-semibold hover:bg-[var(--cream)]" @click="toggleActive(row.id)">{{ row.status === 'active' ? t('common.disable') : t('common.enable') }}</button>
          </div>
        </template>
      </AdminDataTable>
    </AdminPageState>

    <AdminModal v-model="modalOpen" :title="t(form?.id ? 'users.edit' : 'users.invite')">
      <form v-if="form" class="grid gap-4" @submit.prevent="save">
        <p v-if="error" class="rounded-lg bg-[var(--error)]/10 p-3 text-sm text-[var(--error)]" role="alert">{{ error }}</p>
        <AdminFormField id="user-name" :label="t('users.inviteName')" required><AdminInput id="user-name" v-model="form.name" /></AdminFormField>
        <AdminFormField id="user-email" :label="t('users.inviteEmail')" required><AdminInput id="user-email" v-model="form.email" type="email" /></AdminFormField>
        <AdminFormField id="user-role" :label="t('users.role')"><AdminSelect id="user-role" v-model="form.role" :options="roleOptions" /></AdminFormField>
        <AdminSwitch v-model="form.active" :label="t('users.active')" />
        <div class="flex justify-end gap-2">
          <button type="button" class="h-10 rounded-lg border border-[var(--border)] px-4 text-sm font-semibold" @click="modalOpen = false">{{ t('common.cancel') }}</button>
          <button type="submit" class="h-10 rounded-lg bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--primary-foreground)]">{{ t('common.save') }}</button>
        </div>
      </form>
    </AdminModal>
  </div>
</template>
