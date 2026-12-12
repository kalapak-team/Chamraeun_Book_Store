<script setup lang="ts">
const props = withDefaults(defineProps<{ modelValue: boolean; title: string; width?: 'md' | 'lg' | 'xl' }>(), { width: 'md' })
const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>()
const { t } = useI18n()
const widthClass = computed(() => ({ md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' })[props.width])
</script>

<template>
  <Teleport to="body">
    <div v-if="modelValue" class="fixed inset-0 z-[var(--z-index-overlay)] grid place-items-center overflow-y-auto bg-black/50 p-4" @click.self="emit('update:modelValue', false)">
      <section role="dialog" aria-modal="true" class="my-auto w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-xl" :class="widthClass" :aria-label="title">
        <header class="mb-4 flex items-start justify-between gap-4">
          <h2 class="font-serif text-xl font-semibold">{{ title }}</h2>
          <button type="button" class="grid h-8 w-8 shrink-0 place-items-center rounded-lg hover:bg-[var(--cream)]" :aria-label="t('common.close')" @click="emit('update:modelValue', false)">
            <Icon name="heroicons:x-mark" class="h-5 w-5" aria-hidden="true" />
          </button>
        </header>
        <slot />
      </section>
    </div>
  </Teleport>
</template>
