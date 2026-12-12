<script setup lang="ts">
defineProps<{
  label: string
  steps: string[]
  currentStep: number
}>()
</script>

<template>
  <ol class="flex items-start" :aria-label="label">
    <li v-for="(step, index) in steps" :key="step" class="flex min-w-0 flex-1 items-start last:flex-none">
      <div class="grid justify-items-center gap-2">
        <span
          class="grid h-9 w-9 place-items-center rounded-full text-sm font-bold"
          :class="index < currentStep ? 'bg-[var(--success)] text-white' : index === currentStep ? 'bg-[var(--primary)] text-white' : 'bg-[var(--cream)] text-[var(--text-muted)]'"
          :aria-current="index === currentStep ? 'step' : undefined"
        >
          <Icon v-if="index < currentStep" name="heroicons:check" class="h-5 w-5" aria-hidden="true" />
          <span v-else>{{ index + 1 }}</span>
        </span>
        <span class="max-w-24 text-center text-xs text-[var(--text-muted)]">{{ step }}</span>
      </div>
      <span v-if="index < steps.length - 1" class="mx-2 mt-4 h-px flex-1 bg-[var(--border)]" aria-hidden="true" />
    </li>
  </ol>
</template>
