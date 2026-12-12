<script setup lang="ts">
withDefaults(defineProps<{
  imageUrl?: string | null
  title: string
  author?: string
  alt: string
  size?: 'small' | 'medium' | 'large'
  loading?: 'lazy' | 'eager'
  coverColor?: string
  coverAccent?: string
}>(), {
  imageUrl: null,
  author: '',
  size: 'medium',
  loading: 'lazy',
  coverColor: '#5A3A22',
  coverAccent: '#B8893B',
})
</script>

<template>
  <div
    class="relative aspect-[2/3] overflow-hidden rounded-lg bg-[var(--cream)]"
    :class="{
      'w-16': size === 'small',
      'w-32': size === 'medium',
      'w-full': size === 'large',
    }"
    :role="imageUrl ? undefined : 'img'"
    :aria-label="imageUrl ? undefined : alt"
  >
    <NuxtImg
      v-if="imageUrl"
      :src="imageUrl"
      :alt="alt"
      width="480"
      height="720"
      :loading="loading"
      decoding="async"
      class="h-full w-full object-cover"
    />
    <div
      v-else
      class="relative grid h-full place-items-center overflow-hidden p-4 text-center text-white"
      :style="{ background: `linear-gradient(145deg, ${coverColor}, #201812)` }"
    >
      <span
        aria-hidden="true"
        class="absolute inset-2 border border-white/35"
      />
      <span
        aria-hidden="true"
        class="absolute -right-10 -top-8 h-32 w-32 rounded-full opacity-35"
        :style="{ backgroundColor: coverAccent }"
      />
      <span
        aria-hidden="true"
        class="absolute bottom-8 left-1/2 h-1 w-12 -translate-x-1/2"
        :style="{ backgroundColor: coverAccent }"
      />
      <span class="relative z-10 flex max-h-full flex-col items-center justify-center gap-3 drop-shadow-md">
        <span class="line-clamp-4 font-serif text-base font-semibold leading-relaxed md:text-lg">{{ title }}</span>
        <span v-if="author" class="line-clamp-2 text-xs leading-relaxed text-white/90">{{ author }}</span>
      </span>
    </div>
  </div>
</template>
