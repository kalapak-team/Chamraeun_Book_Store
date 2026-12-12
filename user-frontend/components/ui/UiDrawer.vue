<script setup lang="ts">
const props = defineProps<{
  open: boolean
  title: string
  id?: string
  side?: 'left' | 'right'
}>()
const emit = defineEmits<{ close: [] }>()
const { t } = useI18n()
const closeLabel = computed(() => t('common.close'))
const panel = ref<HTMLElement | null>(null)
let previouslyFocused: HTMLElement | null = null
let openDrawerCount = 0
let bodyOverflowBeforeLock = ''
let hasScrollLock = false

const acquireBodyScrollLock = () => {
  if (!import.meta.client || hasScrollLock) return
  if (openDrawerCount === 0) {
    bodyOverflowBeforeLock = document.body.style.overflow
    document.body.style.overflow = 'hidden'
  }
  openDrawerCount += 1
  hasScrollLock = true
}

const releaseBodyScrollLock = () => {
  if (!import.meta.client || !hasScrollLock) return
  openDrawerCount = Math.max(0, openDrawerCount - 1)
  hasScrollLock = false
  if (openDrawerCount === 0) document.body.style.overflow = bodyOverflowBeforeLock
}

const closeOnEscape = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    emit('close')
    return
  }
  if (event.key !== 'Tab' || !panel.value) return
  const focusable = Array.from(panel.value.querySelectorAll<HTMLElement>(
    'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])',
  ))
  if (!focusable.length) return
  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last?.focus()
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first?.focus()
  }
}

watch(() => props.open, async (open) => {
  if (!open || !import.meta.client) return
  acquireBodyScrollLock()
  previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null
  await nextTick()
  if (!props.open) return
  panel.value?.querySelector<HTMLElement>(
    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
  )?.focus()
  window.addEventListener('keydown', closeOnEscape)
}, { immediate: true })

watch(() => props.open, (open) => {
  if (!import.meta.client) return
  if (!open) {
    window.removeEventListener('keydown', closeOnEscape)
    releaseBodyScrollLock()
    previouslyFocused?.focus()
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', closeOnEscape)
  releaseBodyScrollLock()
})
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="fixed inset-0 z-50">
      <button
        type="button"
        class="absolute inset-0 bg-black/35"
        :aria-label="closeLabel"
        @click="$emit('close')"
      />
      <aside
        :id="id"
        ref="panel"
        class="absolute bottom-0 top-0 overflow-y-auto bg-[var(--surface-raised)] p-5 shadow-2xl"
        :class="props.side === 'right' ? 'right-0 w-full max-w-[420px]' : 'left-0 w-[min(88vw,22rem)]'"
        role="dialog"
        aria-modal="true"
        :aria-label="title"
      >
        <div class="mb-6 flex items-center justify-between">
          <h2 class="font-serif text-xl">{{ title }}</h2>
          <button
            type="button"
            class="grid h-10 w-10 place-items-center rounded-full hover:bg-[var(--cream)]"
            :aria-label="closeLabel"
            @click="$emit('close')"
          >
            <Icon name="heroicons:x-mark" class="h-5 w-5" />
          </button>
        </div>
        <slot />
      </aside>
    </div>
  </Teleport>
</template>
