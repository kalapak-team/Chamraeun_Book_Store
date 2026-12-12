<script setup lang="ts">
definePageMeta({ middleware: 'auth' })
const { t } = useI18n()
const cart = useCartStore()
const money = useMoney()
const step = ref(1)
</script>
<template>
  <div class="mx-auto max-w-[960px] px-4 py-10 sm:px-6">
    <h1 class="font-serif text-4xl">{{ t('pages.checkout') }}</h1>
    <div class="mt-6 grid grid-cols-4 gap-2 text-xs">
      <span v-for="(label,index) in [t('pages.profile'),t('pages.address'),t('pages.delivery'),t('pages.payment')]" :key="label"
        class="rounded-full px-3 py-2 text-center" :class="step >= index + 1 ? 'bg-[var(--gold)] text-[#1c1a17]' : 'border border-[var(--border)]'">{{ label }}</span>
    </div>
    <div v-if="step === 1" class="mt-8 grid gap-4 rounded-xl border border-[var(--border)] p-5">
      <label class="grid gap-2 text-sm">{{ t('pages.name') }}<input type="text" required class="h-12 rounded-lg border border-[var(--border)] px-4" /></label>
      <label class="grid gap-2 text-sm">{{ t('pages.email') }}<input type="email" required class="h-12 rounded-lg border border-[var(--border)] px-4" /></label>
      <label class="grid gap-2 text-sm">{{ t('pages.phone') }}<input type="tel" required class="h-12 rounded-lg border border-[var(--border)] px-4" /></label>
    </div>
    <div v-else-if="step === 2" class="mt-8 grid gap-4 rounded-xl border border-[var(--border)] p-5">
      <label class="grid gap-2 text-sm">{{ t('pages.address') }}<input type="text" required class="h-12 rounded-lg border border-[var(--border)] px-4" /></label>
      <label class="grid gap-2 text-sm">{{ t('pages.province') }}<input type="text" required class="h-12 rounded-lg border border-[var(--border)] px-4" /></label>
    </div>
    <div v-else-if="step === 3" class="mt-8 grid gap-3">
      <label class="rounded-xl border border-[var(--border)] p-4"><input type="radio" name="delivery" checked /> {{ t('pages.delivery') }} · Phnom Penh</label>
    </div>
    <div v-else class="mt-8 grid gap-3">
      <label class="rounded-xl border border-[var(--border)] p-4"><input type="radio" name="payment" checked /> {{ t('pages.cod') }}</label>
      <label class="rounded-xl border border-[var(--border)] p-4"><input type="radio" name="payment" /> {{ t('pages.khqr') }}</label>
      <p class="mt-4 font-bold">{{ money.format(cart.subtotalUsd) }}</p>
    </div>
    <div class="mt-6 flex justify-end gap-3">
      <button v-if="step > 1" type="button" class="h-12 rounded-full border border-[var(--border)] px-5" @click="step--">{{ t('common.backToTop') }}</button>
      <button v-if="step < 4" type="button" class="h-12 rounded-full bg-[var(--primary)] px-5 text-sm font-bold text-white" @click="step++">{{ t('pages.continue') }}</button>
      <button v-else type="button" class="h-12 rounded-full bg-[var(--primary)] px-5 text-sm font-bold text-white" @click="cart.clear(); navigateTo('/')">{{ t('pages.placeOrder') }}</button>
    </div>
  </div>
</template>
