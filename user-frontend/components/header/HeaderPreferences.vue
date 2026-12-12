<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    dark: boolean
    appearance?: 'utility' | 'drawer'
  }>(),
  { appearance: 'drawer' },
)

const emit = defineEmits<{ toggleDark: [] }>()
const { locale, setLocale, t } = useI18n()
const ui = useUiStore()
const localePreference = useCookie<'en' | 'km'>('chamraeun-locale', {
  default: () => 'en',
  sameSite: 'lax',
})
const i18nRedirected = useCookie<'en' | 'km'>('i18n_redirected', {
  default: () => 'en',
  sameSite: 'lax',
})

const isUtility = computed(() => props.appearance === 'utility')

const selectLanguage = (nextLocale: 'en' | 'km') => {
  localePreference.value = nextLocale
  i18nRedirected.value = nextLocale
  setLocale(nextLocale)
}

const languageButtonClass = (active: boolean) => [
  'rounded-full font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]',
  isUtility.value ? 'h-7 px-2 text-[11px]' : 'min-h-10 px-3 text-xs',
  active
    ? isUtility.value
      ? 'bg-white text-[#5A3A22]'
      : 'bg-[var(--primary)] text-[var(--primary-foreground)]'
    : isUtility.value
      ? 'text-white/90 hover:bg-white/10'
      : 'text-[var(--text-muted)] hover:bg-[var(--cream)]',
]

const currencyButtonClass = (active: boolean) => [
  'rounded-full font-semibold tabular-nums transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]',
  isUtility.value ? 'h-7 min-w-9 px-2 text-[11px]' : 'min-h-10 min-w-10 px-3 text-xs',
  active
    ? isUtility.value
      ? 'bg-white text-[#5A3A22]'
      : 'bg-[var(--primary)] text-[var(--primary-foreground)]'
    : isUtility.value
      ? 'text-white/90 hover:bg-white/10'
      : 'text-[var(--text-muted)] hover:bg-[var(--cream)]',
]

const darkButtonClass = computed(() =>
  isUtility.value
    ? 'grid h-8 w-8 place-items-center rounded-full text-white transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]'
    : 'grid h-10 w-10 place-items-center rounded-full text-[var(--text)] transition-colors hover:bg-[var(--cream)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]',
)

</script>

<template>
  <div class="flex flex-wrap items-center gap-2" :class="{ 'text-white': props.appearance === 'utility' }">
    <div
      class="inline-flex items-center gap-0.5 rounded-full border p-0.5"
      :class="props.appearance === 'utility' ? 'border-white/30' : 'border-[var(--border)]'"
      role="group"
      :aria-label="t('language.switchTo')"
    >
      <button
        type="button"
        :class="languageButtonClass(locale === 'en')"
        :aria-label="t('account.languageEnglish')"
        :aria-pressed="locale === 'en'"
        :title="t('account.languageEnglish')"
        @click="selectLanguage('en')"
      >
        {{ t('account.languageEnglish') }}
      </button>
      <button
        type="button"
        :class="languageButtonClass(locale === 'km')"
        :aria-label="t('account.languageKhmer')"
        :aria-pressed="locale === 'km'"
        :title="t('account.languageKhmer')"
        @click="selectLanguage('km')"
      >
        {{ t('account.languageKhmer') }}
      </button>
    </div>

    <div
      class="inline-flex items-center gap-0.5 rounded-full border p-0.5"
      :class="props.appearance === 'utility' ? 'border-white/30' : 'border-[var(--border)]'"
      role="group"
      :aria-label="t('currency.switchTo')"
    >
      <button
        type="button"
        :class="currencyButtonClass(ui.currency === 'USD')"
        :aria-label="t('currency.selectUSD')"
        :aria-pressed="ui.currency === 'USD'"
        :title="t('currency.selectUSD')"
        @click="ui.setCurrency('USD')"
      >
        {{ t('currency.shortUSD') }}
      </button>
      <button
        type="button"
        :class="currencyButtonClass(ui.currency === 'KHR')"
        :aria-label="t('currency.selectKHR')"
        :aria-pressed="ui.currency === 'KHR'"
        :title="t('currency.selectKHR')"
        @click="ui.setCurrency('KHR')"
      >
        {{ t('currency.shortKHR') }}
      </button>
    </div>

    <button
      type="button"
      :class="darkButtonClass"
      :aria-label="dark ? t('common.lightMode') : t('common.darkMode')"
      :title="dark ? t('common.lightMode') : t('common.darkMode')"
      @click="emit('toggleDark')"
    >
      <Icon :name="dark ? 'heroicons:sun' : 'heroicons:moon'" class="h-5 w-5" aria-hidden="true" />
    </button>
  </div>
</template>
