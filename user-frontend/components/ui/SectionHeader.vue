<script setup lang="ts">
defineProps<{ title: string; eyebrow?: string; viewAllLabel?: string; viewAllTo?: string }>()
</script>

<template>
  <div class="mb-8 flex items-end justify-between gap-4">
    <div>
      <p v-if="eyebrow" class="mb-2 text-xs font-bold uppercase text-[var(--gold)]">{{ eyebrow }}</p>
      <h2 class="font-serif text-3xl sm:text-4xl">{{ title }}</h2>
    </div>
    <NuxtLink
      v-if="viewAllLabel && viewAllTo"
      :to="viewAllTo"
      class="flex shrink-0 items-center gap-1 text-sm font-bold"
    >
      {{ viewAllLabel }}
      <Icon name="heroicons:arrow-right" class="h-4 w-4" />
    </NuxtLink>
  </div>
</template>
