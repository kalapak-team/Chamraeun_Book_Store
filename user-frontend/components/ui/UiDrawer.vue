<script setup lang="ts">
defineProps<{ open: boolean; title: string }>()
defineEmits<{ close: [] }>()
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="fixed inset-0 z-50">
      <button class="absolute inset-0 bg-black/35" aria-label="Close menu" @click="$emit('close')" />
      <aside
        class="absolute bottom-0 left-0 top-0 w-[min(88vw,22rem)] overflow-y-auto bg-[var(--surface-raised)] p-5 shadow-2xl"
        role="dialog"
        aria-modal="true"
        :aria-label="title"
      >
        <div class="mb-6 flex items-center justify-between">
          <h2 class="font-serif text-xl">{{ title }}</h2>
          <button
            type="button"
            class="grid h-10 w-10 place-items-center rounded-full hover:bg-[var(--cream)]"
            aria-label="Close"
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
