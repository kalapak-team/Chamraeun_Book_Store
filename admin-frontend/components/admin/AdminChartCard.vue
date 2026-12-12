<script setup lang="ts">
interface ChartPoint {
  label: string
  value: number
}
const props = withDefaults(defineProps<{
  title: string
  points: ChartPoint[]
  formatValue?: (value: number) => string
}>(), { formatValue: undefined })
const { t } = useI18n()

const coordinates = computed(() => {
  if (props.points.length < 2) return []
  const values = props.points.map((point) => point.value)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = Math.max(max - min, 1)
  return props.points.map((point, index) => ({
    ...point,
    x: 16 + (index * 568) / (props.points.length - 1),
    y: 180 - ((point.value - min) / span) * 148,
  }))
})
const linePath = computed(() => coordinates.value.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' '))
const areaPath = computed(() => coordinates.value.length ? `${linePath.value} L 584 190 L 16 190 Z` : '')
const output = (value: number) => props.formatValue?.(value) ?? new Intl.NumberFormat().format(value)
</script>

<template>
  <section class="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm">
    <header class="mb-4 flex items-center justify-between gap-3">
      <h2 class="font-serif text-lg font-semibold">{{ title }}</h2>
      <slot name="actions" />
    </header>
    <svg viewBox="0 0 600 220" role="img" class="h-52 w-full overflow-visible" :aria-label="t('common.chartDescription', { title })">
      <defs>
        <linearGradient id="admin-chart-fill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stop-color="var(--gold)" stop-opacity=".26" />
          <stop offset="100%" stop-color="var(--gold)" stop-opacity="0" />
        </linearGradient>
      </defs>
      <line v-for="line in [32, 80, 128, 176]" :key="line" x1="16" :y1="line" x2="584" :y2="line" stroke="var(--border)" stroke-dasharray="3 5" />
      <path v-if="coordinates.length" :d="areaPath" fill="url(#admin-chart-fill)" />
      <path v-if="coordinates.length" :d="linePath" fill="none" stroke="var(--primary)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
      <g v-for="point in coordinates" :key="point.label">
        <circle :cx="point.x" :cy="point.y" r="5" fill="var(--surface)" stroke="var(--primary)" stroke-width="3">
          <title>{{ point.label }}: {{ output(point.value) }}</title>
        </circle>
      </g>
      <template v-for="(point, index) in coordinates" :key="`label-${point.label}`">
        <text v-if="index % Math.max(1, Math.floor(coordinates.length / 6)) === 0" :x="point.x" y="210" text-anchor="middle" fill="var(--text-muted)" font-size="10">{{ point.label }}</text>
      </template>
    </svg>
    <AdminEmptyState v-if="points.length < 2" :title="t('common.emptyTitle')" :description="t('common.chartNoData')" />
  </section>
</template>
