<script setup lang="ts">
import AppButton from '~/components/ui/AppButton.vue'
import IconButton from '~/components/ui/IconButton.vue'
import QuantityStepper from '~/components/ui/QuantityStepper.vue'
import RatingStars from '~/components/ui/RatingStars.vue'
import UiAccordion from '~/components/ui/UiAccordion.vue'
import UiAlert from '~/components/ui/UiAlert.vue'
import UiAvatar from '~/components/ui/UiAvatar.vue'
import UiBadge from '~/components/ui/UiBadge.vue'
import UiBottomSheet from '~/components/ui/UiBottomSheet.vue'
import UiBreadcrumbs from '~/components/ui/UiBreadcrumbs.vue'
import UiCard from '~/components/ui/UiCard.vue'
import UiCheckbox from '~/components/ui/UiCheckbox.vue'
import UiChip from '~/components/ui/UiChip.vue'
import UiConfirmDialog from '~/components/ui/UiConfirmDialog.vue'
import UiDrawer from '~/components/ui/UiDrawer.vue'
import UiDropdown from '~/components/ui/UiDropdown.vue'
import UiEmptyState from '~/components/ui/UiEmptyState.vue'
import UiErrorState from '~/components/ui/UiErrorState.vue'
import UiInput from '~/components/ui/UiInput.vue'
import UiModal from '~/components/ui/UiModal.vue'
import UiPagination from '~/components/ui/UiPagination.vue'
import UiProgressBar from '~/components/ui/UiProgressBar.vue'
import UiRadio from '~/components/ui/UiRadio.vue'
import UiSelect from '~/components/ui/UiSelect.vue'
import UiSkeleton from '~/components/ui/UiSkeleton.vue'
import UiStepper from '~/components/ui/UiStepper.vue'
import UiSwitch from '~/components/ui/UiSwitch.vue'
import UiTable from '~/components/ui/UiTable.vue'
import UiTabs from '~/components/ui/UiTabs.vue'
import UiTextarea from '~/components/ui/UiTextarea.vue'
import UiToast from '~/components/ui/UiToast.vue'
import UiTooltip from '~/components/ui/UiTooltip.vue'
import AuthorCard from '~/components/books/AuthorCard.vue'
import BookCover from '~/components/books/BookCover.vue'
import CategoryCard from '~/components/books/CategoryCard.vue'
import ReviewCard from '~/components/books/ReviewCard.vue'
import type { DropdownItem } from '~/components/ui/UiDropdown.vue'
import type { BreadcrumbItem } from '~/components/ui/UiBreadcrumbs.vue'
import type { TableColumn, TableRow } from '~/components/ui/UiTable.vue'
import type { UiSelectOption } from '~/components/ui/UiSelect.vue'
import type { UiTab } from '~/components/ui/UiTabs.vue'

definePageMeta({
  middleware: () => {
    if (!import.meta.dev) return abortNavigation(createError({ statusCode: 404 }))
  },
})

const { t } = useI18n()
const money = useMoney()
const name = ref('')
const email = ref('')
const message = ref('')
const format = ref('paperback')
const agreed = ref(false)
const updates = ref(true)
const radioFormat = ref('paperback')
const quantity = ref(2)
const page = ref(2)
const activeTab = ref('overview')
const accordionOpen = ref(true)
const modalOpen = ref(false)
const sheetOpen = ref(false)
const drawerOpen = ref(false)
const confirmOpen = ref(false)
const toastVisible = ref(true)
const selectedAction = ref('')

const closeLabel = computed(() => t('styleguide.close'))
const formatOptions = computed<UiSelectOption[]>(() => [
  { value: 'paperback', label: t('styleguide.optionPaperback') },
  { value: 'hardcover', label: t('styleguide.optionHardcover') },
])
const tabItems = computed<UiTab[]>(() => [
  { id: 'overview', label: t('styleguide.tabOverview') },
  { id: 'details', label: t('styleguide.tabDetails') },
  { id: 'reviews', label: t('styleguide.tabReviews') },
])
const activeTabText = computed(() => ({
  overview: t('styleguide.overviewBody'),
  details: t('styleguide.detailsBody'),
  reviews: t('styleguide.reviewsBody'),
}[activeTab.value] ?? t('styleguide.overviewBody')))
const dropdownItems = computed<DropdownItem[]>(() => [
  { id: 'details', label: t('styleguide.dropdownItem') },
])
const breadcrumbItems = computed<BreadcrumbItem[]>(() => [
  { label: t('styleguide.breadcrumbHome'), href: '/' },
  { label: t('styleguide.breadcrumbCatalog'), href: '/books' },
  { label: t('styleguide.breadcrumbCurrent') },
])
const tableColumns = computed<TableColumn[]>(() => [
  { key: 'book', label: t('styleguide.tableBook'), sortable: true },
  { key: 'status', label: t('styleguide.tableStatus') },
  { key: 'price', label: t('styleguide.tablePrice'), sortable: true },
])
const tableRows = computed<TableRow[]>(() => [
  {
    id: 'sample-book',
    book: t('styleguide.sampleBook'),
    status: t('styleguide.available'),
    price: money.format(12),
  },
])
const checkoutSteps = computed(() => [
  t('pages.address'),
  t('pages.delivery'),
  t('pages.payment'),
  t('pages.review'),
])
const colorTokens = computed(() => [
  { label: t('styleguide.paperToken'), className: 'bg-paper' },
  { label: t('styleguide.inkToken'), className: 'bg-ink-950' },
  { label: t('styleguide.primaryToken'), className: 'bg-primary' },
  { label: t('styleguide.accentToken'), className: 'bg-accent' },
  { label: t('styleguide.successToken'), className: 'bg-success' },
  { label: t('styleguide.warningToken'), className: 'bg-warning' },
  { label: t('styleguide.dangerToken'), className: 'bg-danger' },
])

const selectAction = (id: string) => {
  selectedAction.value = id
}
</script>

<template>
  <main class="mx-auto grid max-w-6xl gap-10 px-4 py-10 sm:px-6 lg:px-8">
    <header class="grid gap-3">
      <h1 class="font-serif text-4xl text-[var(--text)]">{{ t('styleguide.title') }}</h1>
      <p class="max-w-2xl text-[var(--text-muted)]">{{ t('styleguide.subtitle') }}</p>
      <UiBreadcrumbs :items="breadcrumbItems" :label="t('styleguide.breadcrumbCurrent')" />
    </header>

    <section class="grid gap-4">
      <h2 class="font-serif text-2xl">{{ t('styleguide.palette') }}</h2>
      <div class="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        <UiCard v-for="token in colorTokens" :key="token.label">
          <div class="mb-3 h-12 rounded-lg border border-[var(--border)]" :class="token.className" />
          <span class="text-sm">{{ token.label }}</span>
        </UiCard>
      </div>
      <h2 class="font-serif text-2xl">{{ t('styleguide.typography') }}</h2>
      <UiCard class="grid gap-3">
        <h3 class="font-serif text-3xl">{{ t('styleguide.title') }}</h3>
        <p>{{ t('styleguide.subtitle') }}</p>
        <p class="text-sm text-[var(--text-muted)]">{{ t('styleguide.inputHint') }}</p>
      </UiCard>
    </section>

    <section class="grid gap-4">
      <h2 class="font-serif text-2xl">{{ t('styleguide.controls') }}</h2>
      <UiCard class="grid gap-5">
        <div class="flex flex-wrap gap-3">
          <AppButton>{{ t('styleguide.primaryAction') }}</AppButton>
          <AppButton variant="secondary">{{ t('styleguide.secondaryAction') }}</AppButton>
          <AppButton disabled>{{ t('styleguide.disabledAction') }}</AppButton>
          <AppButton loading>{{ t('styleguide.loadingAction') }}</AppButton>
          <IconButton :label="t('styleguide.iconAction')">
            <Icon name="heroicons:bell" class="h-5 w-5" />
          </IconButton>
          <UiDropdown :label="t('styleguide.dropdown')" :items="dropdownItems" @select="selectAction" />
          <UiTooltip id="styleguide-tooltip" :text="t('styleguide.tooltip')">
            <span class="inline-flex min-h-11 items-center rounded-lg border border-[var(--border)] px-3 text-sm">
              {{ t('styleguide.tooltip') }}
            </span>
          </UiTooltip>
        </div>
        <div class="grid gap-4 sm:grid-cols-2">
          <UiInput id="styleguide-name" v-model="name" :label="t('styleguide.textInput')" :hint="t('styleguide.inputHint')" />
          <UiInput id="styleguide-email" v-model="email" type="email" :label="t('styleguide.email')" autocomplete="email" />
          <UiSelect id="styleguide-format" v-model="format" :label="t('styleguide.choose')" :options="formatOptions" />
          <UiTextarea id="styleguide-message" v-model="message" :label="t('pages.contactMessage')" :rows="3" />
        </div>
        <div class="flex flex-wrap items-center gap-5">
          <UiCheckbox id="styleguide-agree" v-model="agreed" :label="t('styleguide.accept')" />
          <UiSwitch id="styleguide-updates" v-model="updates" :label="t('styleguide.receiveUpdates')" />
          <UiRadio id="styleguide-radio-paperback" v-model="radioFormat" name="styleguide-format" value="paperback" :label="t('styleguide.optionPaperback')" />
          <UiRadio id="styleguide-radio-hardcover" v-model="radioFormat" name="styleguide-format" value="hardcover" :label="t('styleguide.optionHardcover')" />
          <QuantityStepper
            id="styleguide-quantity"
            v-model="quantity"
            :label="t('styleguide.quantity')"
            :decrease-label="t('styleguide.decreaseQuantity')"
            :increase-label="t('styleguide.increaseQuantity')"
          />
        </div>
      </UiCard>
    </section>

    <section class="grid gap-4">
      <h2 class="font-serif text-2xl">{{ t('styleguide.tags') }}</h2>
      <UiCard class="flex flex-wrap items-center gap-3">
        <UiBadge tone="success">{{ t('styleguide.newRelease') }}</UiBadge>
        <UiBadge tone="warning">{{ t('styleguide.staffPick') }}</UiBadge>
        <UiBadge tone="danger">{{ t('styleguide.unavailable') }}</UiBadge>
        <UiChip :remove-label="t('styleguide.close')" removable>{{ t('styleguide.category') }}</UiChip>
        <RatingStars :rating="4.5" :count="28" />
        <UiAvatar :label="t('styleguide.avatarLabel')" :name="t('styleguide.author')" size="lg" />
      </UiCard>
    </section>

    <section class="grid gap-4">
      <h2 class="font-serif text-2xl">{{ t('styleguide.tabs') }}</h2>
      <UiCard class="grid gap-4">
        <UiTabs v-model="activeTab" :tabs="tabItems" />
        <div :id="`${activeTab}-panel`" role="tabpanel" :aria-labelledby="`${activeTab}-tab`" class="min-h-12 text-sm text-[var(--text-muted)]">
          {{ activeTabText }}
        </div>
        <UiAccordion id="styleguide-disclosure" v-model:open="accordionOpen" :title="t('styleguide.accordionTitle')">
          {{ t('styleguide.accordionBody') }}
        </UiAccordion>
        <UiPagination
          v-model:page="page"
          :page-count="5"
          :label="t('styleguide.tabs')"
          :page-label="t('styleguide.pageLabel')"
          :previous-label="t('styleguide.previous')"
          :next-label="t('styleguide.next')"
        />
      </UiCard>
    </section>

    <section class="grid gap-4">
      <h2 class="font-serif text-2xl">{{ t('styleguide.alertTitle') }}</h2>
      <UiAlert :title="t('styleguide.alertTitle')" tone="success">{{ t('styleguide.alertBody') }}</UiAlert>
      <UiProgressBar :label="t('styleguide.progress')" :value="68">
        <span class="text-xs text-[var(--text-muted)]">{{ t('styleguide.progress') }}</span>
      </UiProgressBar>
      <UiStepper :label="t('styleguide.tabs')" :steps="checkoutSteps" :current-step="1" />
      <div class="grid gap-3 sm:grid-cols-3">
        <UiSkeleton shape="card" />
        <UiSkeleton shape="text" :lines="3" />
        <UiSkeleton shape="circle" />
      </div>
      <UiEmptyState :title="t('styleguide.emptyTitle')" :description="t('styleguide.emptyBody')" />
      <UiErrorState :title="t('styleguide.errorTitle')" :description="t('styleguide.errorBody')" :retry-label="t('styleguide.retry')" />
      <UiToast v-if="toastVisible" :message="t('styleguide.toastMessage')" :close-label="closeLabel" tone="success" @dismiss="toastVisible = false" />
      <AppButton v-else variant="secondary" @click="toastVisible = true">{{ t('styleguide.primaryAction') }}</AppButton>
    </section>

    <section class="grid gap-4">
      <h2 class="font-serif text-2xl">{{ t('styleguide.tableBook') }}</h2>
      <UiTable :label="t('styleguide.tableBook')" :columns="tableColumns" :rows="tableRows" row-key="id" @sort="selectAction">
        <template #empty>{{ t('styleguide.emptyBody') }}</template>
      </UiTable>
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <BookCover :title="t('styleguide.sampleBook')" :alt="t('styleguide.coverAlt')" size="medium" />
        <AuthorCard
          :name="t('styleguide.author')"
          :bio="t('styleguide.authorBio')"
          :book-count-label="t('styleguide.bookCount')"
          href="/authors/sophea-vann"
        />
        <CategoryCard
          :name="t('styleguide.category')"
          href="/categories/fiction"
          :count-label="t('styleguide.bookCount')"
          icon-name="heroicons:book-open"
        />
        <ReviewCard
          :title="t('styleguide.reviewTitle')"
          :body="t('styleguide.reviewBody')"
          :author="t('styleguide.reviewAuthor')"
          :meta="t('styleguide.reviewed')"
          :rating="5"
        />
      </div>
    </section>

    <section class="flex flex-wrap gap-3">
      <AppButton variant="secondary" @click="modalOpen = true">{{ t('styleguide.openModal') }}</AppButton>
      <AppButton variant="secondary" @click="sheetOpen = true">{{ t('styleguide.openSheet') }}</AppButton>
      <AppButton variant="secondary" @click="drawerOpen = true">{{ t('styleguide.openDrawer') }}</AppButton>
      <AppButton variant="secondary" @click="confirmOpen = true">{{ t('styleguide.openConfirm') }}</AppButton>
    </section>

    <UiModal :open="modalOpen" :title="t('styleguide.modalTitle')" :close-label="closeLabel" @close="modalOpen = false">
      <p class="text-sm text-[var(--text-muted)]">{{ t('styleguide.modalBody') }}</p>
    </UiModal>
    <UiBottomSheet :open="sheetOpen" :title="t('styleguide.sheetTitle')" :close-label="closeLabel" @close="sheetOpen = false">
      <p class="text-sm text-[var(--text-muted)]">{{ t('styleguide.sheetBody') }}</p>
    </UiBottomSheet>
    <UiDrawer :open="drawerOpen" :title="t('styleguide.drawerTitle')" side="right" @close="drawerOpen = false">
      <p class="text-sm text-[var(--text-muted)]">{{ t('styleguide.drawerBody') }}</p>
    </UiDrawer>
    <UiConfirmDialog
      :open="confirmOpen"
      :title="t('styleguide.confirmTitle')"
      :description="t('styleguide.confirmBody')"
      :close-label="closeLabel"
      :cancel-label="t('styleguide.cancel')"
      :confirm-label="t('styleguide.confirm')"
      destructive
      @cancel="confirmOpen = false"
      @confirm="confirmOpen = false"
    />
  </main>
</template>
