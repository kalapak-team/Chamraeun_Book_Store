<script setup lang="ts">
export interface DropdownItem {
  id: string
  label: string
  disabled?: boolean
}

defineProps<{
  label: string
  items: DropdownItem[]
}>()
const emit = defineEmits<{ select: [id: string] }>()
const open = ref(false)
const trigger = ref<HTMLButtonElement | null>(null)

const onKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && open.value) {
    open.value = false
    trigger.value?.focus()
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div class="relative inline-block">
    <button
      ref="trigger"
      type="button"
      class="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
      :aria-expanded="open"
      @click="open = !open"
    >
      {{ label }}
      <Icon name="heroicons:chevron-down" class="h-4 w-4" />
    </button>
    <div
      v-if="open"
      class="absolute right-0 z-20 mt-2 min-w-48 rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] p-1 shadow-lg"
      role="menu"
    >
      <button
        v-for="item in items"
        :key="item.id"
        type="button"
        role="menuitem"
        :disabled="item.disabled"
        class="min-h-10 w-full rounded-md px-3 text-left text-sm hover:bg-[var(--cream)] focus-visible:outline-2 focus-visible:outline-[var(--gold)] disabled:opacity-50"
        @click="emit('select', item.id); open = false; trigger?.focus()"
      >
        {{ item.label }}
      </button>
    </div>
  </div>
</template>
