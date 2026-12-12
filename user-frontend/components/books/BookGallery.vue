<script setup lang="ts">
import type { Book } from '~/lib/mock/types'
import BookCover from '~/components/books/BookCover.vue'

const props = defineProps<{ book: Book }>()
const locale = useLocale()
const { t } = useI18n()
const selected = ref(0)
const lightboxOpen = ref(false)
const galleryTrack = ref<HTMLElement | null>(null)
const title = computed(() => locale.value === 'km' ? props.book.title_km : props.book.title_en)
const author = computed(() => locale.value === 'km' ? props.book.author_km : props.book.author_en)
const gallery = computed(() => props.book.gallery?.length
  ? props.book.gallery
  : props.book.coverUrl ? [props.book.coverUrl] : [])
const discount = computed(() => Math.round(
  (1 - props.book.price_usd / (props.book.compare_at_price_usd ?? props.book.price_usd)) * 100,
))

function handleKeydown(event: KeyboardEvent) {
  if (!lightboxOpen.value) return
  if (event.key === 'Escape') lightboxOpen.value = false
  if (event.key === 'ArrowRight' && gallery.value.length > 1) {
    selected.value = (selected.value + 1) % gallery.value.length
  }
  if (event.key === 'ArrowLeft' && gallery.value.length > 1) {
    selected.value = (selected.value - 1 + gallery.value.length) % gallery.value.length
  }
}

function selectImage(index: number) {
  selected.value = index
  const track = galleryTrack.value
  if (!track) return
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  track.scrollTo({ left: track.clientWidth * index, behavior: reducedMotion ? 'instant' : 'smooth' })
}

function updateSelectedImage() {
  const track = galleryTrack.value
  if (track?.clientWidth) selected.value = Math.round(track.scrollLeft / track.clientWidth)
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onUnmounted(() => window.removeEventListener('keydown', handleKeydown))
</script>

<template>
  <section class="mx-auto w-full max-w-[25rem] min-w-0 lg:sticky lg:top-28 lg:mx-0 lg:max-w-none lg:self-start" :aria-label="t('bookDetail.galleryLabel')">
    <div class="relative">
      <div
        ref="galleryTrack"
        class="scroll-smooth overflow-x-auto overscroll-x-contain snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden motion-reduce:scroll-auto lg:overflow-visible"
        @scroll.passive="updateSelectedImage"
      >
        <div class="flex lg:block">
          <button
            type="button"
            class="w-full shrink-0 snap-start rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--gold)] lg:block"
            :aria-label="t('bookDetail.openCover', { title })"
            @click="lightboxOpen = true"
          >
            <BookCover
              v-if="gallery.length"
              :image-url="gallery[0]"
              :title="title"
              :author="author"
              :alt="t('book.coverAlt', { title, author })"
              :cover-color="book.coverColor"
              :cover-accent="book.coverAccent"
              size="large"
              loading="eager"
              class="mx-auto"
            />
            <BookCover
              v-else
              :title="title"
              :author="author"
              :alt="t('book.coverAlt', { title, author })"
              :cover-color="book.coverColor"
              :cover-accent="book.coverAccent"
              size="large"
              loading="eager"
              class="mx-auto"
            />
          </button>
          <button
            v-for="(image, index) in gallery.slice(1)"
            :key="image"
            type="button"
            class="w-full shrink-0 snap-start rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--gold)] lg:hidden"
            :aria-label="t('bookDetail.selectGalleryImage', { number: index + 2 })"
            @click="selectImage(index + 1); lightboxOpen = true"
          >
            <BookCover :image-url="image" :title="title" :author="author" :alt="t('book.coverAlt', { title, author })" size="large" loading="eager" />
          </button>
        </div>
      </div>
      <span
        v-if="book.badge || book.compare_at_price_usd"
        class="absolute left-4 top-4 rounded-full px-3 py-1.5 text-sm font-bold shadow"
        :class="book.badge === 'New' ? 'bg-[var(--success)] text-white' : 'bg-[var(--gold)] text-[#1c1a17]'"
      >
        {{ book.badge === 'New' ? t('book.new') : `-${discount}%` }}
      </span>
      <span
        v-if="book.isBestseller"
        class="absolute bottom-4 left-4 rounded-full bg-[var(--surface-raised)] px-3 py-1.5 text-xs font-semibold text-[var(--text)] shadow"
      >
        {{ t('bookDetail.bestseller') }}
      </span>
    </div>

    <div v-if="gallery.length > 1" class="mt-4 flex justify-center gap-2 lg:justify-start">
      <button
        v-for="(_, index) in gallery"
        :key="index"
        type="button"
        class="h-2.5 w-2.5 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
        :class="selected === index ? 'bg-[var(--gold)]' : 'bg-[var(--border)]'"
        :aria-label="t('bookDetail.selectGalleryImage', { number: index + 1 })"
        :aria-current="selected === index ? 'true' : undefined"
        @click="selectImage(index)"
      />
    </div>
    <div v-if="gallery.length > 1" class="mt-4 hidden gap-3 lg:flex">
      <button
        v-for="(image, index) in gallery"
        :key="`thumbnail-${image}`"
        type="button"
        class="rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold)]"
        :class="selected === index ? 'ring-2 ring-[var(--gold)]' : 'opacity-75 hover:opacity-100'"
        :aria-label="t('bookDetail.selectGalleryImage', { number: index + 1 })"
        :aria-current="selected === index ? 'true' : undefined"
        @click="selectImage(index)"
      >
        <BookCover
          :image-url="image"
          :title="title"
          :author="author"
          :alt="t('bookDetail.galleryImageAlt', { title, number: index + 1 })"
          :cover-color="book.coverColor"
          :cover-accent="book.coverAccent"
          size="small"
        />
      </button>
    </div>

    <div
      v-if="lightboxOpen"
      class="fixed inset-0 z-[70] grid place-items-center bg-black/90 p-4"
      role="dialog"
      aria-modal="true"
      :aria-label="t('bookDetail.galleryLabel')"
      @click.self="lightboxOpen = false"
    >
      <button
        type="button"
        class="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--gold)]"
        :aria-label="t('common.close')"
        @click="lightboxOpen = false"
      >
        <Icon name="heroicons:x-mark" class="h-6 w-6" />
      </button>
      <BookCover
        v-if="gallery.length"
        :image-url="gallery[selected]"
        :title="title"
        :author="author"
        :alt="t('book.coverAlt', { title, author })"
        :cover-color="book.coverColor"
        :cover-accent="book.coverAccent"
        size="large"
        class="w-auto max-w-[min(90vw,28rem)]"
        loading="eager"
      />
      <BookCover
        v-else
        :title="title"
        :author="author"
        :alt="t('book.coverAlt', { title, author })"
        :cover-color="book.coverColor"
        :cover-accent="book.coverAccent"
        size="large"
        class="w-auto max-w-[min(90vw,28rem)]"
        loading="eager"
      />
    </div>
  </section>
</template>
