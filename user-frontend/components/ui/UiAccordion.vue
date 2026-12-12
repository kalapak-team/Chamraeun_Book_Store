<script setup lang="ts">
defineProps<{
  id: string
  title: string
  open: boolean
}>()
const emit = defineEmits<{ 'update:open': [value: boolean] }>()
</script>

<template>
  <section class="rounded-lg border border-[var(--border)] bg-[var(--surface)]">
    <h3>
      <button
        type="button"
        class="flex min-h-12 w-full items-center justify-between gap-4 px-4 text-left font-semibold focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
        :aria-expanded="open"
        :aria-controls="`${id}-panel`"
        @click="emit('update:open', !open)"
      >
        {{ title }}
        <Icon name="heroicons:chevron-down" class="h-5 w-5 shrink-0 transition-transform" :class="{ 'rotate-180': open }" />
      </button>
    </h3>
    <div v-if="open" :id="`${id}-panel`" class="px-4 pb-4 text-sm text-[var(--text-muted)]">
      <slot />
    </div>
  </section>
</template>
