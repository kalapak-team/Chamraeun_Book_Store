<script setup lang="ts">
const props = withDefaults(defineProps<{
  label: string
  name: string
  imageUrl?: string
  size?: 'sm' | 'md' | 'lg'
}>(), {
  imageUrl: '',
  size: 'md',
})
const initials = computed(() => props.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] ?? '').join(''))
</script>

<template>
  <span
    class="inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-[var(--cream)] font-semibold text-[var(--text)]"
    :class="{
      'h-8 w-8 text-xs': size === 'sm',
      'h-11 w-11 text-sm': size === 'md',
      'h-16 w-16 text-lg': size === 'lg',
    }"
    role="img"
    :aria-label="label"
  >
    <img v-if="imageUrl" :src="imageUrl" :alt="name" class="h-full w-full object-cover" loading="lazy" decoding="async" />
    <span v-else aria-hidden="true">{{ initials }}</span>
  </span>
</template>
