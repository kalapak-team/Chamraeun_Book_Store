<script setup lang="ts">
const props = withDefaults(defineProps<{
  imageUrl?: string | null
  title: string
  alt: string
  size?: 'small' | 'medium' | 'large'
}>(), {
  imageUrl: null,
  size: 'medium',
})
const failed = ref(false)

watch(() => props.imageUrl, () => {
  failed.value = false
})
</script>

<template>
  <div
    class="relative aspect-[3/4] overflow-hidden rounded-lg bg-[var(--cream)]"
    :class="{
      'w-16': size === 'small',
      'w-32': size === 'medium',
      'w-full': size === 'large',
    }"
  >
    <img
      v-if="imageUrl && !failed"
      :src="imageUrl"
      :alt="alt"
      class="h-full w-full object-cover"
      loading="lazy"
      decoding="async"
      @error="failed = true"
    />
    <div v-else class="grid h-full place-items-center p-3 text-center">
      <span class="line-clamp-4 font-serif text-sm text-[var(--text-muted)]">{{ title }}</span>
    </div>
  </div>
</template>
