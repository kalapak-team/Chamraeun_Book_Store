import { onBeforeUnmount, onMounted, ref } from 'vue'

export interface ScrollCarouselOptions {
  direction?: 'ltr' | 'rtl'
  autoplay?: boolean
  autoplayInterval?: number
}

export function useScrollCarousel(options: ScrollCarouselOptions = {}) {
  const track = ref<HTMLElement | null>(null)
  const canPrevious = ref(false)
  const canNext = ref(false)
  const progress = ref(0)
  const dragging = ref(false)
  const suppressClick = ref(false)
  let resizeObserver: ResizeObserver | undefined
  let mutationObserver: MutationObserver | undefined
  let autoplayTimer: number | undefined
  let pointerStartX = 0
  let pointerStartScroll = 0
  let pointerId: number | undefined
  let hasMoved = false

  const reduceMotion = () =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const position = (element: HTMLElement) => Math.max(0, Math.abs(element.scrollLeft))

  const update = () => {
    const element = track.value
    if (!element) return

    const maxScroll = Math.max(0, element.scrollWidth - element.clientWidth)
    const currentScroll = Math.min(maxScroll, position(element))
    progress.value = maxScroll ? Math.round((currentScroll / maxScroll) * 100) : 0
    canPrevious.value = currentScroll > 2
    canNext.value = currentScroll < maxScroll - 2
  }

  const scrollPage = (direction: -1 | 1) => {
    const element = track.value
    if (!element) return
    const rtlMultiplier = options.direction === 'rtl' ? -1 : 1
    element.scrollBy({
      left: direction * element.clientWidth * rtlMultiplier,
      behavior: reduceMotion() ? 'auto' : 'smooth',
    })
  }

  const handlePointerDown = (event: PointerEvent) => {
    const element = track.value
    if (!element || event.pointerType !== 'mouse' || event.button !== 0) return

    pointerId = event.pointerId
    pointerStartX = event.clientX
    pointerStartScroll = element.scrollLeft
    hasMoved = false
  }

  const handlePointerMove = (event: PointerEvent) => {
    const element = track.value
    if (!element || !dragging.value || event.pointerId !== pointerId) return

    const delta = event.clientX - pointerStartX
    if (!hasMoved && Math.abs(delta) > 4) {
      hasMoved = true
      dragging.value = true
      element.setPointerCapture(event.pointerId)
    }
    if (hasMoved) {
      event.preventDefault()
      const directionMultiplier = options.direction === 'rtl' ? -1 : 1
      element.scrollLeft = pointerStartScroll - delta * directionMultiplier
    }
  }

  const finishPointer = (event: PointerEvent) => {
    const element = track.value
    if (!element || event.pointerId !== pointerId) return

    if (hasMoved) {
      suppressClick.value = true
      window.setTimeout(() => {
        suppressClick.value = false
      }, 0)
    }
    if (element.hasPointerCapture(event.pointerId)) element.releasePointerCapture(event.pointerId)
    dragging.value = false
    pointerId = undefined
    hasMoved = false
  }

  const suppressDraggedClick = (event: MouseEvent) => {
    if (!suppressClick.value) return
    event.preventDefault()
    event.stopPropagation()
    suppressClick.value = false
  }

  const handleKeydown = (event: KeyboardEvent) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    const forward = event.key === 'ArrowRight' ? 1 : -1
    scrollPage((options.direction === 'rtl' ? -forward : forward) as -1 | 1)
  }

  const handleFocusIn = (event: FocusEvent) => {
    const element = track.value
    const target = event.target
    if (!element || !(target instanceof HTMLElement)) return

    let slide: HTMLElement = target
    while (slide.parentElement && slide.parentElement !== element) {
      slide = slide.parentElement
    }
    if (slide.parentElement !== element) return
    const trackBounds = element.getBoundingClientRect()
    const slideBounds = slide.getBoundingClientRect()
    const leftDelta = slideBounds.left - trackBounds.left
    const rightDelta = slideBounds.right - trackBounds.right
    const delta = leftDelta < 0 ? leftDelta : rightDelta > 0 ? rightDelta : 0
    if (delta) element.scrollBy({ left: delta, behavior: reduceMotion() ? 'auto' : 'smooth' })
  }

  const isFocusInside = (event: FocusEvent) => {
    const element = track.value
    const nextTarget = event.relatedTarget
    return !!element && nextTarget instanceof Node && element.contains(nextTarget)
  }

  const stopAutoplay = () => {
    if (autoplayTimer !== undefined) window.clearInterval(autoplayTimer)
    autoplayTimer = undefined
  }

  const pauseAutoplay = () => stopAutoplay()

  const resumeAutoplay = () => {
    if (!options.autoplay || autoplayTimer !== undefined) return
    autoplayTimer = window.setInterval(() => {
      if (canNext.value) scrollPage(1)
      else track.value?.scrollTo({ left: 0, behavior: reduceMotion() ? 'auto' : 'smooth' })
    }, options.autoplayInterval ?? 5000)
  }

  onMounted(() => {
    const element = track.value
    if (!element) return

    element.addEventListener('scroll', update, { passive: true })
    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', finishPointer)
    window.addEventListener('pointercancel', finishPointer)
    update()
    resizeObserver = new ResizeObserver(update)
    resizeObserver.observe(element)
    Array.from(element.children).forEach((child) => resizeObserver?.observe(child))
    mutationObserver = new MutationObserver(() => {
      Array.from(element.children).forEach((child) => resizeObserver?.observe(child))
      update()
    })
    mutationObserver.observe(element, { childList: true })
    resumeAutoplay()
  })

  onBeforeUnmount(() => {
    track.value?.removeEventListener('scroll', update)
    window.removeEventListener('pointermove', handlePointerMove)
    window.removeEventListener('pointerup', finishPointer)
    window.removeEventListener('pointercancel', finishPointer)
    resizeObserver?.disconnect()
    mutationObserver?.disconnect()
    stopAutoplay()
  })

  return {
    track,
    canPrevious,
    canNext,
    progress,
    dragging,
    handlePointerDown,
    handlePointerMove,
    finishPointer,
    suppressDraggedClick,
    handleKeydown,
    handleFocusIn,
    isFocusInside,
    scrollPage,
    pauseAutoplay,
    resumeAutoplay,
  }
}
