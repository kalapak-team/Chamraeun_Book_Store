<script setup lang="ts">
import type { AccountAddress } from '~/composables/useAccountMock'

definePageMeta({ middleware: 'account-auth', layout: 'account' })

const { t } = useI18n()
const account = useAccountMock()
const isOpen = ref(false)
const confirmDelete = ref<AccountAddress | null>(null)
const editingId = ref<string | null>(null)
const phoneError = ref(false)
const notice = ref('')
const form = reactive({
  label: 'home',
  recipient: '',
  phone: '',
  street: '',
  district: 'Daun Penh',
  province: 'Phnom Penh',
  isDefault: false,
})
const provinces = [
  { value: 'Phnom Penh', label: 'provincePhnomPenh' },
  { value: 'Siem Reap', label: 'provinceSiemReap' },
  { value: 'Battambang', label: 'provinceBattambang' },
  { value: 'Kandal', label: 'provinceKandal' },
  { value: 'Kampong Cham', label: 'provinceKampongCham' },
]
const districts = [
  { value: 'Daun Penh', label: 'districtDaunPenh' },
  { value: 'Tuol Kouk', label: 'districtTuolKouk' },
  { value: 'Chamkar Mon', label: 'districtChamkarMon' },
  { value: 'Siem Reap', label: 'districtSiemReap' },
  { value: 'Svay Dangkum', label: 'districtSvayDangkum' },
  { value: 'Battambang', label: 'districtBattambang' },
  { value: 'Sangkat', label: 'districtSangkat' },
  { value: 'Ta Khmao', label: 'districtTaKhmao' },
  { value: 'Kampong Cham', label: 'districtKampongCham' },
  { value: 'Boeung Keng Kang', label: 'districtBoeungKengKang' },
]
const locationName = (value: string) => {
  const option = [...provinces, ...districts].find((item) => item.value === value)
  return option ? t(`account.${option.label}`) : value
}
const resetForm = () => {
  form.label = 'home'
  form.recipient = account.value.profile.name
  form.phone = account.value.profile.phone
  form.street = ''
  form.district = 'Daun Penh'
  form.province = 'Phnom Penh'
  form.isDefault = account.value.addresses.length === 0
  editingId.value = null
  phoneError.value = false
}
const openAddress = (address?: AccountAddress) => {
  resetForm()
  if (address) {
    editingId.value = address.id
    form.label = address.label
    form.recipient = address.recipient
    form.phone = address.phone
    form.street = address.street
    form.district = address.district
    form.province = address.province
    form.isDefault = address.isDefault
  }
  isOpen.value = true
}
const saveAddress = () => {
  if (!/^\+855\d{8,9}$/.test(form.phone.trim())) {
    phoneError.value = true
    return
  }
  phoneError.value = false
  if (form.isDefault) account.value.addresses.forEach((address) => { address.isDefault = false })
  const nextAddress: AccountAddress = {
    id: editingId.value ?? `addr-${Date.now()}`,
    label: form.label,
    recipient: form.recipient.trim(),
    phone: form.phone.trim(),
    street: form.street.trim(),
    district: form.district,
    province: form.province,
    isDefault: form.isDefault || account.value.addresses.length === 0,
  }
  const currentIndex = account.value.addresses.findIndex((address) => address.id === nextAddress.id)
  if (currentIndex >= 0) account.value.addresses[currentIndex] = nextAddress
  else account.value.addresses.push(nextAddress)
  notice.value = t('account.addressSaved')
  isOpen.value = false
}
const deleteAddress = () => {
  if (!confirmDelete.value) return
  const wasDefault = confirmDelete.value.isDefault
  account.value.addresses = account.value.addresses.filter((address) => address.id !== confirmDelete.value?.id)
  if (wasDefault && account.value.addresses[0]) account.value.addresses[0].isDefault = true
  confirmDelete.value = null
  notice.value = t('account.addressDeleted')
}
useHead({ title: `${t('account.addresses')} | ${t('app.name')}` })
</script>

<template>
  <div class="grid min-w-0 gap-6">
    <header class="flex flex-wrap items-end justify-between gap-4">
      <div><h1 class="font-serif text-3xl font-semibold">{{ t('account.addressesTitle') }}</h1><p class="mt-2 text-sm text-[var(--text-muted)]">{{ t('account.addressesIntro') }}</p></div>
      <button type="button" class="inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-[var(--primary-foreground)]" @click="openAddress()">
        <Icon name="heroicons:plus" class="h-5 w-5" aria-hidden="true" />{{ t('account.addAddress') }}
      </button>
    </header>
    <p v-if="notice" role="status" class="rounded-xl border border-[var(--success)]/30 bg-[var(--success)]/10 p-4 text-sm">{{ notice }}</p>
    <div v-if="account.addresses.length" class="grid gap-5 md:grid-cols-2">
      <article v-for="address in account.addresses" :key="address.id" class="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm transition-shadow duration-150 hover:shadow-md">
        <div class="flex items-start justify-between gap-3">
          <div class="flex items-center gap-3">
            <span class="grid h-10 w-10 place-items-center rounded-xl bg-[var(--cream)] text-[var(--primary)]"><Icon name="heroicons:map-pin" class="h-5 w-5" aria-hidden="true" /></span>
            <div><h2 class="font-serif text-lg font-semibold">{{ address.label === 'work' ? t('account.workAddress') : t('account.homeAddress') }}</h2><span v-if="address.isDefault" class="mt-1 inline-flex rounded-full bg-[var(--cream)] px-2.5 py-1 text-xs font-semibold text-[var(--primary)]">{{ t('account.default') }}</span></div>
          </div>
          <div class="flex gap-2">
            <button type="button" class="rounded-full border border-[var(--border)] px-3 py-2 text-sm font-semibold" :aria-label="t('account.editAddressFor', { name: address.recipient })" @click="openAddress(address)">{{ t('account.edit') }}</button>
            <button type="button" class="grid h-10 w-10 place-items-center rounded-full border border-[var(--border)] text-[var(--danger)]" :aria-label="t('account.deleteAddressFor', { name: address.recipient })" @click="confirmDelete = address"><Icon name="heroicons:trash" class="h-4 w-4" aria-hidden="true" /></button>
          </div>
        </div>
        <div class="mt-5 space-y-1 text-sm">
          <p class="font-semibold">{{ address.recipient }}</p><p>{{ address.phone }}</p><p class="text-[var(--text-muted)]">{{ address.street }}</p>
          <p class="text-[var(--text-muted)]">{{ locationName(address.district) }}, {{ locationName(address.province) }}</p>
        </div>
      </article>
    </div>
    <section v-else class="grid justify-items-center gap-3 rounded-2xl border border-dashed border-[var(--border)] bg-[var(--surface)] px-5 py-14 text-center">
      <Icon name="heroicons:map-pin" class="h-10 w-10 text-[var(--text-muted)]" aria-hidden="true" />
      <h2 class="font-semibold">{{ t('account.noAddress') }}</h2><p class="max-w-sm text-sm text-[var(--text-muted)]">{{ t('account.noAddressText') }}</p>
      <button type="button" class="mt-2 rounded-full bg-[var(--primary)] px-5 py-2.5 text-sm font-semibold text-[var(--primary-foreground)]" @click="openAddress()">{{ t('account.addAddress') }}</button>
    </section>

    <div v-if="isOpen" class="fixed inset-0 z-[var(--z-index-overlay)] grid place-items-center overflow-y-auto bg-black/50 p-4" @click.self="isOpen = false">
      <section role="dialog" aria-modal="true" :aria-labelledby="'address-form-title'" class="my-6 w-full max-w-xl rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-xl">
        <div class="flex items-start justify-between gap-4"><h2 id="address-form-title" class="font-serif text-xl font-semibold">{{ t('account.addressFormTitle') }}</h2><button type="button" class="grid h-9 w-9 place-items-center rounded-full hover:bg-[var(--cream)]" :aria-label="t('common.close')" @click="isOpen = false"><Icon name="heroicons:x-mark" class="h-5 w-5" aria-hidden="true" /></button></div>
        <form class="mt-5 grid gap-4 sm:grid-cols-2" @submit.prevent="saveAddress">
          <label class="grid gap-2 text-sm sm:col-span-2">{{ t('account.recipient') }}<input v-model="form.recipient" required autocomplete="name" class="h-11 rounded-lg border border-[var(--border)] bg-[var(--page-bg)] px-3 outline-none focus:border-[var(--gold)]" /></label>
          <label class="grid gap-2 text-sm">{{ t('account.addressLabel') }}<select v-model="form.label" class="h-11 rounded-lg border border-[var(--border)] bg-[var(--page-bg)] px-3"><option value="home">{{ t('account.homeAddress') }}</option><option value="work">{{ t('account.workAddress') }}</option></select></label>
          <label class="grid gap-2 text-sm">{{ t('account.phone') }}<input v-model="form.phone" required type="tel" autocomplete="tel" :aria-invalid="phoneError" class="h-11 rounded-lg border border-[var(--border)] bg-[var(--page-bg)] px-3 outline-none focus:border-[var(--gold)]" /><span class="text-xs text-[var(--text-muted)]">{{ t('account.phoneHint') }}</span><span v-if="phoneError" role="alert" class="text-xs text-[var(--danger)]">{{ t('account.phoneInvalid') }}</span></label>
          <label class="grid gap-2 text-sm sm:col-span-2">{{ t('account.street') }}<input v-model="form.street" required autocomplete="street-address" class="h-11 rounded-lg border border-[var(--border)] bg-[var(--page-bg)] px-3 outline-none focus:border-[var(--gold)]" /></label>
          <label class="grid gap-2 text-sm">{{ t('account.province') }}<select v-model="form.province" class="h-11 rounded-lg border border-[var(--border)] bg-[var(--page-bg)] px-3"><option v-for="province in provinces" :key="province.value" :value="province.value">{{ t(`account.${province.label}`) }}</option></select></label>
          <label class="grid gap-2 text-sm">{{ t('account.district') }}<select v-model="form.district" class="h-11 rounded-lg border border-[var(--border)] bg-[var(--page-bg)] px-3"><option v-for="district in districts" :key="district.value" :value="district.value">{{ t(`account.${district.label}`) }}</option></select></label>
          <label class="flex items-center gap-3 text-sm sm:col-span-2"><input v-model="form.isDefault" type="checkbox" class="h-4 w-4 accent-[var(--primary)]" />{{ t('account.setDefault') }}</label>
          <div class="flex justify-end gap-3 sm:col-span-2"><button type="button" class="rounded-full border border-[var(--border)] px-4 py-2.5 text-sm font-semibold" @click="isOpen = false">{{ t('account.cancel') }}</button><button type="submit" class="rounded-full bg-[var(--primary)] px-5 py-2.5 text-sm font-semibold text-[var(--primary-foreground)]">{{ t('account.saveAddress') }}</button></div>
        </form>
      </section>
    </div>

    <div v-if="confirmDelete" class="fixed inset-0 z-[var(--z-index-overlay)] grid place-items-center bg-black/50 p-4" @click.self="confirmDelete = null">
      <section role="alertdialog" aria-modal="true" :aria-labelledby="'delete-address-title'" class="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-xl">
        <h2 id="delete-address-title" class="font-serif text-xl font-semibold">{{ t('account.deleteAddress') }}</h2><p class="mt-3 text-sm text-[var(--text-muted)]">{{ t('account.deleteAddressText') }}</p>
        <div class="mt-6 flex justify-end gap-3"><button type="button" class="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-semibold" @click="confirmDelete = null">{{ t('account.cancel') }}</button><button type="button" class="rounded-full bg-[var(--danger)] px-4 py-2 text-sm font-semibold text-[var(--danger-foreground)]" @click="deleteAddress">{{ t('account.delete') }}</button></div>
      </section>
    </div>
  </div>
</template>
