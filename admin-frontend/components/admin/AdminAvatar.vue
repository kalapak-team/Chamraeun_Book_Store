<script setup lang="ts">
const props = withDefaults(defineProps<{ name: string; src?: string; size?: 'sm' | 'md' | 'lg' }>(), { src: '', size: 'md' })
const initials = computed(() => props.name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part.charAt(0)).join('').toUpperCase())
const sizeClass = computed(() => ({ sm: 'h-8 w-8 text-xs', md: 'h-10 w-10 text-sm', lg: 'h-14 w-14 text-lg' })[props.size])
const { t } = useI18n()
</script>

<template>
  <span class="grid shrink-0 place-items-center overflow-hidden rounded-full bg-[var(--cream)] font-semibold text-[var(--primary)]" :class="sizeClass">
    <img v-if="src" :src="src" :alt="t('common.avatarAlt', { name })" class="h-full w-full object-cover" />
    <span v-else>{{ initials }}</span>
  </span>
</template>
