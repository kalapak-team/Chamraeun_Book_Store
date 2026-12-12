<script setup lang="ts">definePageMeta({ middleware:'auth' }); const { t }=useI18n()</script>
<template><div class="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8"><h1 class="font-serif text-4xl">{{ t('pages.addresses') }}</h1><p class="mt-8 rounded-xl border border-dashed border-[var(--border)] p-10 text-center text-[var(--text-muted)]">{{ t('pages.noAddresses') }}</p></div></template>
