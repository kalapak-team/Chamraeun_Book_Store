<script setup lang="ts">
const props = defineProps<{ modelValue: string; label: string; id: string }>()
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
const { t } = useI18n()
const editor = ref<HTMLDivElement | null>(null)

watch(() => props.modelValue, (value) => {
  if (editor.value && editor.value.textContent !== value) editor.value.textContent = value
}, { immediate: true })
onMounted(() => {
  if (editor.value) editor.value.textContent = props.modelValue
})

const command = (name: string) => {
  editor.value?.focus()
  if (name === 'createLink') {
    const url = window.prompt(t('common.linkUrl'))
    if (!url) return
    document.execCommand(name, false, url)
  } else {
    document.execCommand(name, false)
  }
  emit('update:modelValue', editor.value?.textContent ?? '')
}
const update = () => emit('update:modelValue', editor.value?.textContent ?? '')
</script>

<template>
  <div class="overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--surface)] focus-within:border-[var(--gold)] focus-within:ring-2 focus-within:ring-[var(--gold)]/20">
    <div class="flex flex-wrap gap-1 border-b border-[var(--border)] p-2" role="toolbar" :aria-label="label">
      <button v-for="action in [
        { name: 'bold', label: t('common.bold'), icon: 'B' },
        { name: 'italic', label: t('common.italic'), icon: 'I' },
        { name: 'insertUnorderedList', label: t('common.bulletList'), icon: 'heroicons:list-bullet' },
        { name: 'insertOrderedList', label: t('common.numberedList'), icon: 'heroicons:queue-list' },
        { name: 'createLink', label: t('common.insertLink'), icon: 'heroicons:link' },
      ]" :key="action.name" type="button" class="grid h-8 w-8 place-items-center rounded hover:bg-[var(--cream)]" :aria-label="action.label" :title="action.label" @click="command(action.name)">
        <span v-if="action.icon.length === 1" class="font-serif font-bold" :class="action.icon === 'I' ? 'italic' : ''">{{ action.icon }}</span>
        <Icon v-else :name="action.icon" class="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
    <div :id="id" ref="editor" role="textbox" aria-multiline="true" :aria-label="label" contenteditable="true" class="min-h-32 p-3 text-sm leading-6 outline-none" @input="update" />
  </div>
</template>
