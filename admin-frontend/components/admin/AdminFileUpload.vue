<script setup lang="ts">
const props = withDefaults(defineProps<{ modelValue: File[]; multiple?: boolean; maxSizeMb?: number }>(), { multiple: false, maxSizeMb: 5 })
const emit = defineEmits<{ 'update:modelValue': [files: File[]] }>()
const { t } = useI18n()
const input = ref<HTMLInputElement | null>(null)
const error = ref('')
const previews = ref<Array<{ name: string; url: string }>>([])

const acceptFiles = (files: FileList | File[]) => {
  error.value = ''
  const chosen = Array.from(files)
  const invalidType = chosen.find((file) => !file.type.startsWith('image/'))
  const oversized = chosen.find((file) => file.size > props.maxSizeMb * 1024 * 1024)
  if (invalidType) {
    error.value = t('common.fileTypeError')
    return
  }
  if (oversized) {
    error.value = t('common.fileSizeError', { size: props.maxSizeMb })
    return
  }
  previews.value.forEach((preview) => URL.revokeObjectURL(preview.url))
  const selected = props.multiple ? chosen : chosen.slice(0, 1)
  previews.value = selected.map((file) => ({ name: file.name, url: URL.createObjectURL(file) }))
  emit('update:modelValue', selected)
}
const handleInput = (event: Event) => {
  const files = (event.target as HTMLInputElement).files
  if (files) acceptFiles(files)
}
const handleDrop = (event: DragEvent) => {
  if (event.dataTransfer?.files) acceptFiles(event.dataTransfer.files)
}

onBeforeUnmount(() => previews.value.forEach((preview) => URL.revokeObjectURL(preview.url)))
</script>

<template>
  <div>
    <input ref="input" type="file" accept="image/*" :multiple="multiple" class="sr-only" @change="handleInput" />
    <button
      type="button"
      class="grid min-h-28 w-full place-items-center rounded-lg border border-dashed border-[var(--border)] bg-[var(--surface)] p-4 text-center text-sm text-[var(--text-muted)] transition hover:border-[var(--gold)] hover:bg-[var(--cream)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
      @click="input?.click()"
      @dragover.prevent
      @drop.prevent="handleDrop"
    >
      <span class="grid justify-items-center gap-2">
        <Icon name="heroicons:photo" class="h-6 w-6" aria-hidden="true" />
        {{ t('common.dragFiles') }}
      </span>
    </button>
    <p v-if="error" class="mt-2 text-xs text-[var(--error)]" role="alert">{{ error }}</p>
    <div v-if="previews.length" class="mt-3 flex flex-wrap gap-3">
      <figure v-for="preview in previews" :key="preview.url" class="grid w-20 gap-1">
        <img :src="preview.url" :alt="preview.name" class="h-20 w-20 rounded-lg border border-[var(--border)] object-cover" />
        <figcaption class="truncate text-[10px] text-[var(--text-muted)]">{{ preview.name }}</figcaption>
      </figure>
    </div>
  </div>
</template>
