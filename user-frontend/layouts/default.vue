<template>
  <div class="flex min-h-screen flex-col bg-[var(--page-bg)] text-[var(--text)] transition-colors">
    <SiteHeader />
    <main class="flex-1">
      <slot />
    </main>
    <SiteFooter />
    <CookieBanner />
  </div>
</template>
