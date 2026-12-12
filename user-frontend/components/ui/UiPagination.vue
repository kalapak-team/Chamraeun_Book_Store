<script setup lang="ts">
const props = defineProps<{
  page: number
  pageCount: number
  label: string
  pageLabel: string
  previousLabel: string
  nextLabel: string
}>()
const emit = defineEmits<{ 'update:page': [value: number] }>()
const pages = computed(() => Array.from({ length: Math.max(0, props.pageCount) }, (_, index) => index + 1))
</script>

<template>
  <nav v-if="pageCount > 1" :aria-label="label" class="flex flex-wrap items-center justify-center gap-1">
    <button
      type="button"
      class="min-h-11 min-w-11 rounded-lg px-3 text-sm hover:bg-[var(--cream)] focus-visible:outline-2 focus-visible:outline-[var(--gold)] disabled:cursor-not-allowed disabled:opacity-50"
      :aria-label="previousLabel"
      :disabled="page <= 1"
      @click="emit('update:page', page - 1)"
    >
      <span aria-hidden="true">‹</span>
    </button>
    <button
      v-for="number in pages"
      :key="number"
      type="button"
      class="min-h-11 min-w-11 rounded-lg px-3 text-sm focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
      :class="page === number ? 'bg-[var(--primary)] font-semibold text-[var(--primary-foreground)]' : 'hover:bg-[var(--cream)]'"
      :aria-label="`${pageLabel} ${number}`"
      :aria-current="page === number ? 'page' : undefined"
      @click="emit('update:page', number)"
    >
      {{ number }}
    </button>
    <button
      type="button"
      class="min-h-11 min-w-11 rounded-lg px-3 text-sm hover:bg-[var(--cream)] focus-visible:outline-2 focus-visible:outline-[var(--gold)] disabled:cursor-not-allowed disabled:opacity-50"
      :aria-label="nextLabel"
      :disabled="page >= pageCount"
      @click="emit('update:page', page + 1)"
    >
      <span aria-hidden="true">›</span>
    </button>
  </nav>
</template>
