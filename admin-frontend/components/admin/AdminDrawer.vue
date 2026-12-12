<script setup lang="ts">
withDefaults(defineProps<{ modelValue: boolean; title: string; side?: 'left' | 'right' }>(), { side: 'right' })
const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>()
const { t } = useI18n()
</script>

<template>
  <Teleport to="body">
    <div v-if="modelValue" class="fixed inset-0 z-[var(--z-index-overlay)] bg-black/45" @click.self="emit('update:modelValue', false)">
      <section
        role="dialog"
        aria-modal="true"
        class="absolute top-0 flex h-full w-[min(28rem,92vw)] flex-col border-[var(--border)] bg-[var(--surface)] shadow-xl"
        :class="side === 'right' ? 'right-0 border-l' : 'left-0 border-r'"
        :aria-label="title"
      >
        <header class="flex items-center justify-between gap-4 border-b border-[var(--border)] px-5 py-4">
          <h2 class="font-serif text-lg font-semibold">{{ title }}</h2>
          <button type="button" class="grid h-8 w-8 place-items-center rounded-lg hover:bg-[var(--cream)]" :aria-label="t('common.close')" @click="emit('update:modelValue', false)">
            <Icon name="heroicons:x-mark" class="h-5 w-5" aria-hidden="true" />
          </button>
        </header>
        <div class="min-h-0 flex-1 overflow-y-auto p-5"><slot /></div>
      </section>
    </div>
  </Teleport>
</template>
