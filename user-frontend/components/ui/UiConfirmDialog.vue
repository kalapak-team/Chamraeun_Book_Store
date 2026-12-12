<script setup lang="ts">
import UiModal from '~/components/ui/UiModal.vue'
import AppButton from '~/components/ui/AppButton.vue'

defineProps<{
  open: boolean
  title: string
  description: string
  closeLabel: string
  cancelLabel: string
  confirmLabel: string
  destructive?: boolean
}>()
const emit = defineEmits<{ cancel: []; confirm: [] }>()
</script>

<template>
  <UiModal :open="open" :title="title" :close-label="closeLabel" @close="emit('cancel')">
    <p class="mb-6 text-sm text-[var(--text-muted)]">{{ description }}</p>
    <div class="flex justify-end gap-3">
      <AppButton variant="secondary" @click="emit('cancel')">{{ cancelLabel }}</AppButton>
      <AppButton :variant="destructive ? 'danger' : 'primary'" @click="emit('confirm')">
        {{ confirmLabel }}
      </AppButton>
    </div>
  </UiModal>
</template>
