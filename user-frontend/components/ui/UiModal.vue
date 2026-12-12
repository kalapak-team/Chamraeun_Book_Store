<script setup lang="ts">
import IconButton from '~/components/ui/IconButton.vue'

const props = withDefaults(defineProps<{
  open: boolean
  title: string
  closeLabel: string
  placement?: 'center' | 'bottom'
}>(), {
  placement: 'center',
})
const emit = defineEmits<{ close: [] }>()
const panel = ref<HTMLElement | null>(null)
const titleId = useId()
let previouslyFocused: HTMLElement | null = null

const onKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    emit('close')
    return
  }
  if (event.key !== 'Tab' || !panel.value) return
  const focusable = Array.from(panel.value.querySelectorAll<HTMLElement>(
    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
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
  if (!import.meta.client) return
  if (open) {
    previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null
    await nextTick()
    panel.value?.querySelector<HTMLElement>(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    )?.focus()
    window.addEventListener('keydown', onKeydown)
  } else {
    window.removeEventListener('keydown', onKeydown)
    previouslyFocused?.focus()
    previouslyFocused = null
  }
}, { immediate: true })

onBeforeUnmount(() => {
  if (import.meta.client) window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-50 flex bg-black/45"
      :class="placement === 'bottom' ? 'items-end p-0' : 'items-center justify-center p-4'"
    >
      <button
        type="button"
        class="absolute inset-0 cursor-default"
        :aria-label="closeLabel"
        @click="emit('close')"
      />
      <section
        ref="panel"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="titleId"
        class="relative z-10 w-full max-w-lg rounded-2xl bg-[var(--surface-raised)] p-6 text-[var(--text)] shadow-2xl"
        :class="placement === 'bottom' ? 'rounded-b-none' : ''"
        tabindex="-1"
      >
        <div class="mb-5 flex items-start justify-between gap-4">
          <h2 :id="titleId" class="font-serif text-xl">{{ title }}</h2>
          <IconButton :label="closeLabel" @click="emit('close')">
            <Icon name="heroicons:x-mark" class="h-5 w-5" />
          </IconButton>
        </div>
        <slot />
      </section>
    </div>
  </Teleport>
</template>
