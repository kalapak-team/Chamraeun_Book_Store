<script setup lang="ts">
definePageMeta({ middleware: 'auth' })
const { t } = useI18n()
</script>
<template>
  <div class="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
    <h1 class="font-serif text-4xl">{{ t('pages.account') }}</h1>
    <nav class="mt-8 grid gap-3 sm:grid-cols-5">
      <NuxtLink v-for="item in [
        ['/account/orders','pages.orders'],['/account/addresses','pages.addresses'],['/account/wishlist','pages.wishlist'],
        ['/account/profile','pages.profile'],['/account/security','pages.security']
      ]" :key="item[0]" :to="item[0]" class="rounded-xl border border-[var(--border)] p-5 font-bold hover:border-[var(--gold)]">{{ t(item[1]) }}</NuxtLink>
    </nav>
  </div>
</template>
