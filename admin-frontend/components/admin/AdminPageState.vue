<script setup lang="ts">
import { computed, unref } from 'vue'
import type { Ref } from 'vue'
import type { AdminViewStatus } from '~/composables/useAdminViewState'

const props = defineProps<{ state: AdminViewStatus | Ref<AdminViewStatus> }>()
defineEmits<{ retry: [] }>()
const currentStatus = computed(() => unref(props.state))
</script>

<template>
  <AdminSkeleton v-if="currentStatus === 'loading'" />
  <AdminErrorState v-else-if="currentStatus === 'error'" @retry="$emit('retry')" />
  <slot v-else />
</template>
