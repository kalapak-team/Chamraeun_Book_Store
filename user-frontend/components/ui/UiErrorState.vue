<script setup lang="ts">
import AppButton from '~/components/ui/AppButton.vue'

defineProps<{
  title: string
  description: string
  retryLabel: string
}>()
const emit = defineEmits<{ retry: [] }>()
</script>

<template>
  <section class="grid justify-items-center gap-3 rounded-xl border border-[var(--danger)]/30 bg-[var(--danger)]/5 px-6 py-12 text-center">
    <Icon name="heroicons:exclamation-triangle" class="h-10 w-10 text-[var(--danger)]" aria-hidden="true" />
    <h2 class="font-serif text-xl text-[var(--text)]">{{ title }}</h2>
    <p class="max-w-md text-sm text-[var(--text-muted)]">{{ description }}</p>
    <AppButton variant="secondary" @click="emit('retry')">{{ retryLabel }}</AppButton>
  </section>
</template>
