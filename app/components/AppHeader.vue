<script setup lang="ts">
const { t } = useI18n()

const localePath = useLocalePath()

const navItems = computed(() => [
  { to: '/', label: t('nav.home') },
  { to: '/guidelines', label: t('nav.guidelines') },
  { to: '/support', label: t('nav.support') },
  { to: '/about', label: t('nav.about') },
])
</script>

<template>
  <header class="sticky top-0 z-30 border-b border-ink/10 bg-paper/85 backdrop-blur-md">
    <PrideStripes :thickness="4" class="pointer-events-none absolute inset-x-0 top-0" />
    <div class="mx-auto flex h-16 w-full max-w-5xl items-center gap-3 px-5">
      <NuxtLink
        :to="localePath('/')"
        class="flex shrink-0 items-center gap-2.5"
        :aria-label="t('common.appName')"
      >
        <span class="pride-ring inline-flex shrink-0 rounded-full">
          <span class="flex h-8 w-8 items-center justify-center rounded-full bg-ink">
            <RainbowArc :width="22" />
          </span>
        </span>
        <span class="hidden font-display text-lg tracking-tight sm:inline">Equalis-Rainbow</span>
      </NuxtLink>

      <nav class="ml-2 hidden items-center gap-1 lg:flex" :aria-label="t('nav.menu')">
        <NuxtLink
          v-for="item in navItems"
          :key="item.to"
          :to="localePath(item.to)"
          class="rounded-full px-3 py-1.5 text-sm font-semibold text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink"
          active-class="bg-ink/10 text-ink"
        >
          {{ item.label }}
        </NuxtLink>
      </nav>

      <div class="ml-auto flex items-center gap-2">
        <LocaleSwitcher />
        <NuxtLink :to="localePath('/new')" class="btn-accent text-sm">
          {{ t('nav.newPost') }}
        </NuxtLink>
      </div>
    </div>
  </header>
</template>
