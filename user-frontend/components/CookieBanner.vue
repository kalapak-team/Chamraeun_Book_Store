<script setup lang="ts">
const config = useRuntimeConfig()
const enabled = computed(() => Boolean(config.public.cookieConsent))
const dismissed = useCookie<boolean>('chamraeun-cookie-consent', { default: () => false })
const { t } = useI18n()
</script>

<template>
  <Transition name="toast">
    <div v-if="enabled && !dismissed"
      class="fixed bottom-20 left-3 right-3 z-50 rounded-xl border border-[var(--border)] bg-[var(--surface-raised)] p-4 shadow-xl md:bottom-4 md:left-auto md:right-4 md:max-w-sm">
      <p class="text-sm leading-6">{{ t('common.cookieMessage') }}</p>
      <div class="mt-3 flex justify-end">
        <button type="button" class="rounded-full bg-[var(--primary)] px-4 py-2 text-sm font-bold text-white"
          @click="dismissed = true">{{ t('common.close') }}</button>
      </div>
    </div>
  </Transition>
</template>
