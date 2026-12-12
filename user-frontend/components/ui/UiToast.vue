<script setup lang="ts">
import IconButton from '~/components/ui/IconButton.vue'

withDefaults(defineProps<{
  message: string
  closeLabel: string
  tone?: 'success' | 'info' | 'danger'
}>(), {
  tone: 'info',
})
const emit = defineEmits<{ dismiss: [] }>()
</script>

<template>
  <div
    class="flex items-center gap-4 rounded-xl border bg-[var(--surface-raised)] p-4 text-sm text-[var(--text)] shadow-lg"
    :class="{
      'border-[var(--success)]': tone === 'success',
      'border-[var(--info)]': tone === 'info',
      'border-[var(--danger)]': tone === 'danger',
    }"
    :role="tone === 'danger' ? 'alert' : 'status'"
  >
    <p class="flex-1">{{ message }}</p>
    <IconButton :label="closeLabel" @click="emit('dismiss')">
      <Icon name="heroicons:x-mark" class="h-5 w-5" />
    </IconButton>
  </div>
</template>
