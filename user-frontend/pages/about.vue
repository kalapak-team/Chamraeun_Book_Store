<script setup lang="ts">const { t }=useI18n(); useHead({title:`${t('pages.about')} | ${t('app.name')}`})</script>
<template><div class="mx-auto max-w-3xl px-4 py-16 sm:px-6"><h1 class="font-serif text-4xl">{{ t('pages.about') }}</h1><p class="mt-6 leading-8 text-[var(--text-muted)]">{{ t('app.foundationDescription') }}</p></div></template>
