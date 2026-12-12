<script setup lang="ts">
import type { AdminViewStatus } from '~/composables/useAdminViewState'

defineProps<{ state: AdminViewStatus }>()
defineEmits<{ retry: [] }>()
</script>

<template>
  <AdminSkeleton v-if="state === 'loading'" />
  <AdminErrorState v-else-if="state === 'error'" @retry="$emit('retry')" />
  <slot v-else />
</template>
