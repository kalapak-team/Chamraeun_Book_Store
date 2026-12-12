<script setup lang="ts">
const { t, locale } = useI18n()
const cart = useCartStore()
const money = useMoney()
const coupon = ref('')

useHead({ title: `${t('cart.title')} | ${t('app.name')}` })
</script>

<template>
  <div class="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
    <h1 class="font-serif text-4xl">{{ t('cart.title') }}</h1>
    <div v-if="cart.items.length" class="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
      <div class="grid gap-4">
        <article v-for="item in cart.items" :key="item.book.id"
          class="grid grid-cols-[88px_1fr] gap-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:grid-cols-[96px_1fr_auto]">
          <NuxtLink :to="`/books/${item.book.slug}`">
            <img :src="item.book.coverUrl ?? ''" :alt="locale === 'km' ? item.book.title_km : item.book.title_en"
              width="96" height="144" class="aspect-[2/3] w-24 rounded object-cover" />
          </NuxtLink>
          <div>
            <NuxtLink :to="`/books/${item.book.slug}`" class="font-serif text-lg">
              {{ locale === 'km' ? item.book.title_km : item.book.title_en }}
            </NuxtLink>
            <p class="mt-1 text-sm text-[var(--text-muted)]">
              {{ locale === 'km' ? item.book.author_km : item.book.author_en }}
            </p>
            <div class="mt-4 flex items-center gap-2">
              <button type="button" class="grid h-9 w-9 place-items-center rounded border border-[var(--border)]"
                :aria-label="t('cart.quantity')" @click="cart.setQuantity(item.book.id, item.quantity - 1)">−</button>
              <span class="w-8 text-center">{{ item.quantity }}</span>
              <button type="button" class="grid h-9 w-9 place-items-center rounded border border-[var(--border)]"
                :aria-label="t('cart.quantity')" @click="cart.setQuantity(item.book.id, item.quantity + 1)">+</button>
            </div>
          </div>
          <div class="col-start-2 text-right sm:col-start-auto">
            <p class="font-bold">{{ money.format(item.book.price_usd * item.quantity) }}</p>
            <button type="button" class="mt-3 text-sm text-[var(--error)]" @click="cart.remove(item.book.id)">
              {{ t('cart.remove') }}
            </button>
          </div>
        </article>
      </div>
      <aside class="h-fit rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <div class="h-2 overflow-hidden rounded-full bg-[var(--cream)]">
          <div class="h-full rounded-full bg-[var(--gold)]"
            :style="{ width: `${Math.min(100, (cart.subtotalUsd / 25) * 100)}%` }" />
        </div>
        <p class="mt-2 text-xs text-[var(--text-muted)]">
          {{ cart.freeShippingRemainingUsd > 0
            ? t('cart.freeShipping', { amount: money.usd(cart.freeShippingRemainingUsd) })
            : t('cart.freeShippingReached') }}
        </p>
        <label class="mt-5 block text-sm font-bold" for="cart-coupon">{{ t('cart.coupon') }}</label>
        <div class="mt-2 flex gap-2">
          <input id="cart-coupon" v-model="coupon" type="text"
            class="h-11 min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface-raised)] px-3 text-sm" />
          <button type="button" class="h-11 rounded-lg border border-[var(--border)] px-4 text-sm font-bold">
            {{ t('cart.apply') }}
          </button>
        </div>
        <div class="mt-5 flex items-end justify-between border-t border-[var(--border)] pt-5">
          <span>{{ t('cart.subtotal') }}</span>
          <div class="text-right">
            <strong class="block text-lg">{{ money.format(cart.subtotalUsd) }}</strong>
            <span class="text-xs text-[var(--text-muted)]">
              {{ money.currency.value === 'USD' ? money.khr(cart.subtotalUsd) : money.usd(cart.subtotalUsd) }}
            </span>
          </div>
        </div>
        <NuxtLink to="/checkout" class="mt-5 flex h-12 items-center justify-center rounded-full bg-[var(--primary)] text-sm font-bold text-white">
          {{ t('cart.checkout') }}
        </NuxtLink>
      </aside>
    </div>
    <div v-else class="mt-12 grid min-h-80 place-items-center rounded-xl border border-dashed border-[var(--border)] text-center">
      <div>
        <Icon name="heroicons:shopping-bag" class="mx-auto h-12 w-12 text-[var(--text-muted)]" />
        <p class="mt-4 font-serif text-xl">{{ t('cart.empty') }}</p>
        <NuxtLink to="/books" class="mt-5 inline-flex h-11 items-center rounded-full bg-[var(--primary)] px-5 text-sm font-bold text-white">
          {{ t('cart.browse') }}
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
