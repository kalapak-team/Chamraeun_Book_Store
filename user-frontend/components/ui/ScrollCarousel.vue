<script setup lang="ts">
import { useScrollCarousel } from '~/composables/useScrollCarousel'

const props = withDefaults(
  defineProps<{
    label: string
    previousLabel: string
    nextLabel: string
    progressLabel: string
    direction?: 'ltr' | 'rtl'
    autoplay?: boolean
    autoplayInterval?: number
  }>(),
  {
    direction: 'ltr',
    autoplay: false,
    autoplayInterval: 5000,
  },
)

const {
  track,
  canPrevious,
  canNext,
  progress,
  dragging,
  handlePointerDown,
  suppressDraggedClick,
  handleKeydown,
  handleFocusIn,
  isFocusInside,
  scrollPage,
  pauseAutoplay,
  resumeAutoplay,
} = useScrollCarousel({
  direction: props.direction,
  autoplay: props.autoplay,
  autoplayInterval: props.autoplayInterval,
})

const onFocusIn = (event: FocusEvent) => {
  handleFocusIn(event)
  pauseAutoplay()
}

const onFocusOut = (event: FocusEvent) => {
  if (!isFocusInside(event)) resumeAutoplay()
}
</script>

<template>
  <div class="scroll-carousel" :dir="direction">
    <div class="scroll-carousel__frame">
      <div
        ref="track"
        class="scroll-carousel__track"
        :class="{ 'is-dragging': dragging }"
        role="region"
        tabindex="0"
        :aria-label="label"
        @pointerdown="handlePointerDown"
        @click.capture="suppressDraggedClick"
        @keydown="handleKeydown"
        @focusin="onFocusIn"
        @pointerenter="pauseAutoplay"
        @pointerleave="resumeAutoplay"
        @focusout="onFocusOut"
      >
        <slot />
      </div>
      <div class="scroll-carousel__fade scroll-carousel__fade--start" :class="{ 'is-visible': canPrevious }" />
      <div class="scroll-carousel__fade scroll-carousel__fade--end" :class="{ 'is-visible': canNext }" />
      <button
        type="button"
        class="scroll-carousel__arrow scroll-carousel__arrow--start"
        :disabled="!canPrevious"
        :aria-label="previousLabel"
        @click="scrollPage(-1)"
      >
        <Icon :name="direction === 'rtl' ? 'heroicons:chevron-right' : 'heroicons:chevron-left'" class="h-5 w-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        class="scroll-carousel__arrow scroll-carousel__arrow--end"
        :disabled="!canNext"
        :aria-label="nextLabel"
        @click="scrollPage(1)"
      >
        <Icon :name="direction === 'rtl' ? 'heroicons:chevron-left' : 'heroicons:chevron-right'" class="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
    <div
      class="scroll-carousel__progress"
      role="progressbar"
      :aria-label="progressLabel"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-valuenow="progress"
    >
      <span :style="{ width: `${progress}%` }" />
    </div>
  </div>
</template>

<style scoped>
.scroll-carousel {
  --carousel-gap: 16px;
}

@media (max-width: 639px) {
  .scroll-carousel {
    margin-inline: -16px;
  }
}

.scroll-carousel__frame {
  position: relative;
}

.scroll-carousel__track {
  display: flex;
  gap: var(--carousel-gap);
  overflow-x: auto;
  overscroll-behavior-x: contain;
  padding: 2px 16px 8px;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
  cursor: grab;
}

.scroll-carousel__track::-webkit-scrollbar {
  display: none;
}

.scroll-carousel__track.is-dragging {
  cursor: grabbing;
  user-select: none;
}

.scroll-carousel__track:focus-visible {
  outline: 2px solid var(--gold);
  outline-offset: 3px;
}

.scroll-carousel__track :slotted(*) {
  flex: 0 0 calc((100% - var(--carousel-gap)) / 2.2);
  scroll-snap-align: start;
  scroll-snap-stop: always;
}

.scroll-carousel__fade {
  position: absolute;
  z-index: 1;
  top: 0;
  bottom: 8px;
  width: 32px;
  pointer-events: none;
  opacity: 0;
  transition: opacity 160ms ease;
}

.scroll-carousel__fade.is-visible {
  opacity: 1;
}

.scroll-carousel__fade--start {
  inset-inline-start: 0;
  background: linear-gradient(to right, var(--page-bg), transparent);
}

.scroll-carousel__fade--end {
  inset-inline-end: 0;
  background: linear-gradient(to left, var(--page-bg), transparent);
}

.scroll-carousel[dir='rtl'] .scroll-carousel__fade--start {
  background: linear-gradient(to left, var(--page-bg), transparent);
}

.scroll-carousel[dir='rtl'] .scroll-carousel__fade--end {
  background: linear-gradient(to right, var(--page-bg), transparent);
}

.scroll-carousel__arrow {
  position: absolute;
  z-index: 2;
  top: 50%;
  display: none;
  width: 44px;
  height: 44px;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--border);
  border-radius: 9999px;
  background: var(--surface-raised);
  color: var(--text);
  box-shadow: 0 5px 16px rgb(34 28 20 / 12%);
  transform: translateY(-50%);
  transition: opacity 160ms ease, background-color 160ms ease;
}

.scroll-carousel__arrow:disabled {
  cursor: default;
  opacity: 0;
  pointer-events: none;
}

.scroll-carousel__arrow:not(:disabled):hover {
  background: var(--cream);
}

.scroll-carousel__arrow--start {
  inset-inline-start: 0;
}

.scroll-carousel__arrow--end {
  inset-inline-end: 0;
}

.scroll-carousel__progress {
  width: min(120px, 30vw);
  height: 3px;
  margin: 14px auto 0;
  overflow: hidden;
  border-radius: 9999px;
  background: var(--border);
}

.scroll-carousel__progress span {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--gold);
  transition: width 160ms ease;
}

@media (min-width: 640px) {
  .scroll-carousel__track {
    padding-inline: 0;
  }

  .scroll-carousel__track :slotted(*) {
    flex-basis: calc((100% - (var(--carousel-gap) * 2)) / 3.2);
  }
}

@media (min-width: 1024px) {
  .scroll-carousel__track :slotted(*) {
    flex-basis: calc((100% - (var(--carousel-gap) * 3)) / 4.2);
  }

  .scroll-carousel__arrow {
    display: flex;
  }
}

@media (hover: none), (pointer: coarse) {
  .scroll-carousel__arrow {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .scroll-carousel__fade,
  .scroll-carousel__progress span {
    transition: none;
  }
}
</style>
