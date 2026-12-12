<script setup lang="ts">
defineProps<{ modelValue: boolean; title: string; message: string; destructive?: boolean }>()
const emit = defineEmits<{ 'update:modelValue': [value: boolean]; confirm: [] }>()
const { t } = useI18n()
const cancel = () => emit('update:modelValue', false)
const confirm = () => {
  emit('confirm')
  emit('update:modelValue', false)
}
</script>

<template>
  <AdminModal :model-value="modelValue" :title="title" @update:model-value="emit('update:modelValue', $event)">
    <p class="text-sm leading-6 text-[var(--text-muted)]">{{ message }}</p>
    <div class="mt-6 flex justify-end gap-2">
      <button type="button" class="rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-semibold hover:bg-[var(--cream)]" @click="cancel">{{ t('common.cancel') }}</button>
      <button type="button" class="rounded-lg px-4 py-2 text-sm font-semibold text-white" :class="destructive ? 'bg-[var(--error)]' : 'bg-[var(--primary)]'" @click="confirm">{{ t('common.confirm') }}</button>
    </div>
  </AdminModal>
</template>
