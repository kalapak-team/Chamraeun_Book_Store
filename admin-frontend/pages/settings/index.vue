<script setup lang="ts">
import type { AdminMockData } from '~/composables/useAdminMock'

type SettingsTab = 'store' | 'contact' | 'currency' | 'shipping' | 'payments' | 'social' | 'notifications' | 'emailSeo'
type AdminSettings = AdminMockData['settings']

definePageMeta({ layout: 'default' })

const { t } = useI18n()
const admin = useAdminMock()
const { addToast } = useAdminToast()
const view = useAdminViewState()
const activeTab = ref<SettingsTab>('store')
const settings = ref<AdminSettings>(structuredClone(admin.data.value.settings))
const error = ref('')
const tabs = computed(() => (['store', 'contact', 'currency', 'shipping', 'payments', 'social', 'notifications', 'emailSeo'] as SettingsTab[]).map((id) => ({
  id,
  label: t(`settings.tabs.${id}`),
})))
const currencyOptions = computed(() => [
  { value: 'USD', label: t('common.usd') },
  { value: 'KHR', label: t('common.riel') },
])
const emailLooksValid = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
const toggleLanguage = (language: 'en' | 'km', checked: boolean) => {
  if (checked) {
    if (!settings.value.languages.includes(language)) settings.value.languages = [...settings.value.languages, language]
  } else {
    settings.value.languages = settings.value.languages.filter((item) => item !== language)
  }
}
const save = () => {
  if (!emailLooksValid(settings.value.email) || !emailLooksValid(settings.value.notificationEmail)
    || !Number.isFinite(settings.value.exchangeRate) || settings.value.exchangeRate <= 0
    || settings.value.shippingFeeUsdCents < 0 || settings.value.freeShippingUsdCents < 0
    || settings.value.languages.length === 0) {
    error.value = t('settings.validation')
    return
  }
  Object.assign(admin.data.value.settings, structuredClone(settings.value))
  error.value = ''
  addToast(t('settings.saved'), 'success')
}

useHead(() => ({ title: `${t('navigation.settings')} | ${t('app.name')}` }))
</script>

<template>
  <div>
    <AdminPageHeader :title="t('navigation.settings')" :description="t('settings.description')">
      <template #actions>
        <button type="button" class="h-10 rounded-lg bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--primary-foreground)] hover:opacity-90" @click="save">{{ t('common.save') }}</button>
      </template>
    </AdminPageHeader>
    <AdminPageState :state="view.status" @retry="view.retry">
      <div class="grid min-w-0 gap-5">
        <AdminTabs v-model="activeTab" :tabs="tabs" :label="t('settings.description')" />
        <p v-if="error" class="rounded-lg bg-[var(--error)]/10 p-3 text-sm text-[var(--error)]" role="alert">{{ error }}</p>

        <section v-if="activeTab === 'store'" class="grid gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
          <div class="grid gap-4 sm:grid-cols-2">
            <AdminFormField id="store-name-en" :label="t('settings.storeNameEnglish')"><AdminInput id="store-name-en" v-model="settings.storeName.en" /></AdminFormField>
            <AdminFormField id="store-name-km" :label="t('settings.storeNameKhmer')"><AdminInput id="store-name-km" v-model="settings.storeName.km" lang="km" class="tracking-normal leading-6" /></AdminFormField>
          </div>
          <fieldset class="grid gap-3 sm:grid-cols-2">
            <legend class="mb-1 text-sm font-semibold">{{ t('settings.languages') }}</legend>
            <label class="flex items-center gap-2 text-sm"><input type="checkbox" :checked="settings.languages.includes('en')" @change="toggleLanguage('en', ($event.target as HTMLInputElement).checked)" />{{ t('languages.english') }}</label>
            <label class="flex items-center gap-2 text-sm"><input type="checkbox" :checked="settings.languages.includes('km')" @change="toggleLanguage('km', ($event.target as HTMLInputElement).checked)" />{{ t('languages.khmer') }}</label>
          </fieldset>
        </section>

        <section v-else-if="activeTab === 'contact'" class="grid gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm sm:grid-cols-2">
          <AdminFormField id="contact-phone" :label="t('common.phone')"><AdminInput id="contact-phone" v-model="settings.phone" type="tel" /></AdminFormField>
          <AdminFormField id="contact-email" :label="t('common.email')"><AdminInput id="contact-email" v-model="settings.email" type="email" /></AdminFormField>
          <AdminFormField id="contact-telegram" :label="t('settings.telegram')"><AdminInput id="contact-telegram" v-model="settings.telegram" type="url" /></AdminFormField>
          <AdminFormField id="contact-address-en" :label="t('settings.addressEnglish')"><AdminInput id="contact-address-en" v-model="settings.address.en" /></AdminFormField>
          <AdminFormField id="contact-address-km" :label="t('settings.addressKhmer')"><AdminInput id="contact-address-km" v-model="settings.address.km" lang="km" class="tracking-normal leading-6" /></AdminFormField>
          <AdminFormField id="contact-hours-en" :label="t('settings.hoursEnglish')"><AdminInput id="contact-hours-en" v-model="settings.hours.en" /></AdminFormField>
          <AdminFormField id="contact-hours-km" :label="t('settings.hoursKhmer')"><AdminInput id="contact-hours-km" v-model="settings.hours.km" lang="km" class="tracking-normal leading-6" /></AdminFormField>
        </section>

        <section v-else-if="activeTab === 'currency'" class="grid gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm sm:grid-cols-2">
          <AdminFormField id="store-currency" :label="t('common.currency')"><AdminSelect id="store-currency" v-model="settings.currency" :options="currencyOptions" /></AdminFormField>
          <AdminFormField id="exchange-rate" :label="t('settings.exchangeRate')"><AdminInput id="exchange-rate" :model-value="String(settings.exchangeRate)" type="number" @update:model-value="settings.exchangeRate = Number($event)" /></AdminFormField>
        </section>

        <section v-else-if="activeTab === 'shipping'" class="grid gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
          <div class="grid gap-4 sm:grid-cols-2">
            <AdminFormField id="shipping-fee" :label="t('settings.shippingFee')"><AdminInput id="shipping-fee" :model-value="String(settings.shippingFeeUsdCents / 100)" type="number" @update:model-value="settings.shippingFeeUsdCents = Math.round(Number($event) * 100)" /></AdminFormField>
            <AdminFormField id="free-shipping" :label="t('settings.freeShipping')"><AdminInput id="free-shipping" :model-value="String(settings.freeShippingUsdCents / 100)" type="number" @update:model-value="settings.freeShippingUsdCents = Math.round(Number($event) * 100)" /></AdminFormField>
          </div>
          <h2 class="font-serif text-lg font-semibold">{{ t('settings.shippingZones') }}</h2>
          <div v-for="(zone, index) in settings.shippingZones" :key="`${zone.name.en}-${index}`" class="grid gap-3 rounded-lg border border-[var(--border)] p-4 sm:grid-cols-3">
            <AdminFormField :id="`zone-en-${index}`" :label="t('settings.zoneName')"><AdminInput :id="`zone-en-${index}`" v-model="zone.name.en" /></AdminFormField>
            <AdminFormField :id="`zone-km-${index}`" :label="t('people.nameKhmer')"><AdminInput :id="`zone-km-${index}`" v-model="zone.name.km" lang="km" class="tracking-normal leading-6" /></AdminFormField>
            <AdminFormField :id="`zone-fee-${index}`" :label="t('settings.zoneFee')"><AdminInput :id="`zone-fee-${index}`" :model-value="String(zone.feeUsdCents / 100)" type="number" @update:model-value="zone.feeUsdCents = Math.round(Number($event) * 100)" /></AdminFormField>
          </div>
        </section>

        <section v-else-if="activeTab === 'payments'" class="grid gap-5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
          <AdminSwitch v-model="settings.payments.khqr" :label="t('settings.khqr')" />
          <AdminSwitch v-model="settings.payments.aba" :label="t('settings.aba')" />
          <AdminSwitch v-model="settings.payments.cod" :label="t('settings.cod')" />
          <div class="rounded-lg border border-dashed border-[var(--border)] p-4 text-sm text-[var(--text-muted)]">{{ t('settings.paymentKeysPlaceholder') }}</div>
        </section>

        <section v-else-if="activeTab === 'social'" class="grid gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
          <AdminFormField id="social-facebook" :label="t('settings.facebook')"><AdminInput id="social-facebook" v-model="settings.social.facebook" type="url" /></AdminFormField>
          <AdminFormField id="social-instagram" :label="t('settings.instagram')"><AdminInput id="social-instagram" v-model="settings.social.instagram" type="url" /></AdminFormField>
          <AdminFormField id="social-website" :label="t('settings.website')"><AdminInput id="social-website" v-model="settings.social.website" type="url" /></AdminFormField>
        </section>

        <section v-else-if="activeTab === 'notifications'" class="grid gap-5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
          <AdminFormField id="notification-email" :label="t('settings.notificationEmail')"><AdminInput id="notification-email" v-model="settings.notificationEmail" type="email" /></AdminFormField>
          <AdminSwitch v-model="settings.notifications.orderUpdates" :label="t('settings.orderUpdates')" />
          <AdminSwitch v-model="settings.notifications.lowStock" :label="t('settings.lowStockAlerts')" />
          <AdminSwitch v-model="settings.notifications.promotions" :label="t('settings.promotionalEmails')" />
        </section>

        <section v-else class="grid gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
          <h2 class="font-serif text-lg font-semibold">{{ t('settings.defaultSeo') }}</h2>
          <AdminFormField id="seo-title-en" :label="t('settings.seoTitleEnglish')"><AdminInput id="seo-title-en" v-model="settings.seo.title.en" /></AdminFormField>
          <AdminFormField id="seo-title-km" :label="t('settings.seoTitleKhmer')"><AdminInput id="seo-title-km" v-model="settings.seo.title.km" lang="km" class="tracking-normal leading-6" /></AdminFormField>
          <AdminFormField id="seo-description-en" :label="t('settings.seoDescriptionEnglish')"><AdminTextarea id="seo-description-en" v-model="settings.seo.description.en" :rows="3" /></AdminFormField>
          <AdminFormField id="seo-description-km" :label="t('settings.seoDescriptionKhmer')"><AdminTextarea id="seo-description-km" v-model="settings.seo.description.km" :rows="3" lang="km" class="tracking-normal leading-6" /></AdminFormField>
          <h2 class="mt-2 font-serif text-lg font-semibold">{{ t('settings.emailTemplateHeading') }}</h2>
          <AdminFormField id="order-email-en" :label="t('settings.orderEmailEnglish')"><AdminTextarea id="order-email-en" v-model="settings.orderEmailTemplate.en" :rows="3" /></AdminFormField>
          <AdminFormField id="order-email-km" :label="t('settings.orderEmailKhmer')"><AdminTextarea id="order-email-km" v-model="settings.orderEmailTemplate.km" :rows="3" lang="km" class="tracking-normal leading-6" /></AdminFormField>
        </section>
      </div>
    </AdminPageState>
  </div>
</template>
