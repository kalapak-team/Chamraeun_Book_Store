<script setup lang="ts">
defineProps<{
  removable?: boolean
  removeLabel?: string
}>()
const emit = defineEmits<{ remove: [] }>()
</script>

<template>
  <span class="inline-flex min-h-9 items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 text-sm text-[var(--text)]">
    <slot />
    <button
      v-if="removable"
      type="button"
      class="grid h-7 w-7 place-items-center rounded-full hover:bg-[var(--cream)] focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
      :aria-label="removeLabel"
      @click="emit('remove')"
    >
      <Icon name="heroicons:x-mark" class="h-4 w-4" />
    </button>
  </span>
</template>
