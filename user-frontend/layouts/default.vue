<template>
  <div class="min-h-screen bg-[var(--page-bg)] text-[var(--text)] transition-colors">
    <SiteHeader />
    <main>
      <slot />
    </main>
    <SiteFooter />
    <CookieBanner />
  </div>
</template>
