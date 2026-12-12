<script setup lang="ts">
definePageMeta({ middleware: 'account-auth', layout: 'account' })

const { t } = useI18n()
const account = useAccountMock()
const notice = ref('')
const notificationOptions = computed(() => [
  { key: 'orderUpdates' as const, label: t('account.orderUpdates'), description: t('account.orderUpdatesText') },
  { key: 'promotions' as const, label: t('account.promotions'), description: t('account.promotionsText') },
  { key: 'newsletter' as const, label: t('account.newsletter'), description: t('account.newsletterText') },
])
const saveNotifications = () => { notice.value = t('account.notificationsSaved') }
useHead({ title: `${t('account.notifications')} | ${t('app.name')}` })
</script>

<template>
  <div class="grid min-w-0 gap-6">
    <header>
      <h1 class="font-serif text-3xl font-semibold">{{ t('account.notificationsTitle') }}</h1>
      <p class="mt-2 text-sm text-[var(--text-muted)]">{{ t('account.notificationsIntro') }}</p>
    </header>
    <p v-if="notice" role="status" class="rounded-xl border border-[var(--success)]/30 bg-[var(--success)]/10 p-4 text-sm">{{ notice }}</p>
    <section class="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
      <div class="divide-y divide-[var(--border)]">
        <label v-for="option in notificationOptions" :key="option.key" class="flex cursor-pointer items-start justify-between gap-5 py-5 first:pt-0 last:pb-0">
          <span class="min-w-0"><span class="block font-semibold">{{ option.label }}</span><span class="mt-1 block text-sm leading-6 text-[var(--text-muted)]">{{ option.description }}</span></span>
          <span class="relative mt-1 inline-flex shrink-0">
            <input v-model="account.notifications[option.key]" type="checkbox" role="switch" class="peer sr-only" :aria-label="option.label" />
            <span class="h-6 w-11 rounded-full bg-[var(--border)] transition-colors duration-150 peer-checked:bg-[var(--primary)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--gold)]" />
            <span class="pointer-events-none absolute left-1 top-1 h-4 w-4 rounded-full bg-white transition-transform duration-150 peer-checked:translate-x-5" />
          </span>
        </label>
      </div>
      <div class="mt-6 flex justify-end">
        <button type="button" class="rounded-full bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-[var(--primary-foreground)] transition duration-150 hover:brightness-110" @click="saveNotifications">{{ t('account.savePreferences') }}</button>
      </div>
    </section>
  </div>
</template>
