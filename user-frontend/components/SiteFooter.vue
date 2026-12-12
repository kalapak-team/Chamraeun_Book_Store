<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <footer class="border-t border-[var(--border)] bg-[var(--surface)]">
    <div class="mx-auto grid max-w-[1280px] gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-5 lg:px-8">
      <div class="lg:col-span-2">
        <NuxtLink to="/" class="inline-flex">
          <img
            src="/images/chamraeun-book-store-logo.png"
            :alt="t('app.name')"
            width="1536"
            height="1024"
            class="brand-logo h-auto w-36 object-contain"
          />
        </NuxtLink>
        <p class="mt-4 max-w-sm text-sm leading-7 text-[var(--text-muted)]">{{ t('footer.about') }}</p>
      </div>
      <div>
        <h2 class="font-serif text-base">{{ t('footer.help') }}</h2>
        <nav class="mt-4 grid gap-3 text-sm text-[var(--text-muted)]">
          <NuxtLink to="/shipping">{{ t('footer.shipping') }}</NuxtLink>
          <NuxtLink to="/returns">{{ t('footer.returns') }}</NuxtLink>
          <NuxtLink to="/faq">{{ t('footer.faq') }}</NuxtLink>
          <NuxtLink to="/contact">{{ t('footer.contact') }}</NuxtLink>
        </nav>
      </div>
      <div>
        <h2 class="font-serif text-base">{{ t('footer.shop') }}</h2>
        <nav class="mt-4 grid gap-3 text-sm text-[var(--text-muted)]">
          <NuxtLink to="/books">{{ t('footer.new') }}</NuxtLink>
          <NuxtLink to="/books">{{ t('footer.bestsellers') }}</NuxtLink>
          <NuxtLink to="/books">{{ t('footer.khmer') }}</NuxtLink>
          <NuxtLink to="/deals">{{ t('footer.gifts') }}</NuxtLink>
        </nav>
      </div>
      <div>
        <h2 class="font-serif text-base">{{ t('footer.contact') }}</h2>
        <address class="mt-4 grid gap-2 not-italic text-sm text-[var(--text-muted)]">
          <a href="tel:+85512345678">+855 12 345 678</a>
          <a href="mailto:hello@chamraeunbookstore.com">hello@chamraeunbookstore.com</a>
          <a href="https://maps.google.com" target="_blank" rel="noopener">{{ t('footer.address') }}</a>
          <span>{{ t('footer.hours') }}</span>
        </address>
        <div class="mt-5 flex flex-wrap gap-2 text-[10px] font-bold">
          <span class="rounded border border-[var(--border)] px-2 py-1">KHQR</span>
          <span class="rounded border border-[var(--border)] px-2 py-1">ABA</span>
        </div>
      </div>
    </div>
    <div class="border-t border-[var(--border)]">
      <div
        class="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-[var(--text-muted)] sm:px-6 lg:px-8"
      >
        <span>© {{ new Date().getFullYear() }} {{ t('app.name') }}. {{ t('footer.rights') }}</span>
        <nav class="flex gap-4">
          <NuxtLink to="/privacy">{{ t('footer.privacy') }}</NuxtLink><NuxtLink to="/terms">{{
            t('footer.terms')
          }}</NuxtLink>
        </nav>
      </div>
    </div>
  </footer>
</template>
