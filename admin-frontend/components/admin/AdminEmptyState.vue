<script setup lang="ts">
withDefaults(defineProps<{
  title?: string
  description?: string
  icon?: string
}>(), {
  title: undefined,
  description: undefined,
  icon: 'heroicons:inbox',
})
const { t } = useI18n()
</script>

<template>
  <div class="grid justify-items-center gap-3 px-5 py-12 text-center">
    <span class="grid h-12 w-12 place-items-center rounded-full bg-[var(--cream)] text-[var(--primary)]">
      <Icon :name="icon" class="h-6 w-6" aria-hidden="true" />
    </span>
    <div>
      <h3 class="font-semibold">{{ title ?? t('common.emptyTitle') }}</h3>
      <p class="mt-1 max-w-md text-sm leading-6 text-[var(--text-muted)]">{{ description ?? t('common.emptyDescription') }}</p>
    </div>
    <slot name="action" />
  </div>
</template>
