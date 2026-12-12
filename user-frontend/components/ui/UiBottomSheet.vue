<script setup lang="ts">
import UiModal from '~/components/ui/UiModal.vue'

defineProps<{
  open: boolean
  title: string
  closeLabel: string
}>()
const emit = defineEmits<{ close: [] }>()
</script>

<template>
  <UiModal
    :open="open"
    :title="title"
    :close-label="closeLabel"
    placement="bottom"
    @close="emit('close')"
  >
    <slot />
  </UiModal>
</template>
