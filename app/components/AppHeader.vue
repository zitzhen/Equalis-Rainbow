<script setup lang="ts">
const navItems = [
  { to: '/', label: 'Home' },
  { to: '/guidelines', label: 'Guidelines' },
  { to: '/support', label: 'Support' },
  { to: '/about', label: 'About' },
]
</script>

<template>
  <header class="sticky top-0 z-30 border-b border-ink/10 bg-paper/85 backdrop-blur-md">
    <div class="mx-auto flex h-16 w-full max-w-5xl items-center gap-4 px-5">
      <NuxtLink
        to="/"
        class="flex items-center gap-2.5"
        aria-label="Equalis-Rainbow home"
      >
        <span class="flex h-8 w-8 items-center justify-center rounded-full bg-ink">
          <RainbowArc :width="22" />
        </span>
        <span class="font-display text-lg tracking-tight">Equalis-Rainbow</span>
      </NuxtLink>

      <nav class="ml-2 hidden items-center gap-1 md:flex" aria-label="Main">
        <NuxtLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="rounded-full px-3 py-1.5 text-sm font-semibold text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink"
          active-class="bg-ink/10 text-ink"
        >
          {{ item.label }}
        </NuxtLink>
      </nav>

      <div class="ml-auto flex items-center gap-2">
        <NuxtLink to="/new" class="btn-accent text-sm">
          Share your story
        </NuxtLink>
      </div>
    </div>
  </header>
</template>
