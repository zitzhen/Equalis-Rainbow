<script setup lang="ts">
const { t } = useI18n()

const pillars = computed(() => [
  { key: 'prejudice', title: t('home.pillar1Title'), body: t('home.pillar1Body') },
  { key: 'understanding', title: t('home.pillar2Title'), body: t('home.pillar2Body') },
  { key: 'equality', title: t('home.pillar3Title'), body: t('home.pillar3Body') },
  { key: 'support', title: t('home.pillar4Title'), body: t('home.pillar4Body') },
  { key: 'speak', title: t('home.pillar5Title'), body: t('home.pillar5Body') },
])
</script>

<template>
  <ul class="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
    <li v-for="pillar in pillars" :key="pillar.key" class="flex flex-col gap-2">
      <span
        class="flex h-9 w-9 items-center justify-center rounded-full border-2 border-ink/80"
        aria-hidden="true"
      >
        <span class="h-2.5 w-2.5 rounded-full" :class="`pillar-dot-${pillar.key}`" />
      </span>
      <p class="font-display text-sm leading-snug">
        {{ pillar.title }}
      </p>
      <p class="text-sm leading-relaxed text-ink-soft">
        {{ pillar.body }}
      </p>
    </li>
  </ul>
</template>

<style scoped>
.pillar-dot-prejudice {
  background-color: var(--color-rainbow-red);
}

.pillar-dot-understanding {
  background-color: var(--color-rainbow-orange);
}

.pillar-dot-equality {
  background-color: var(--color-rainbow-yellow);
}

.pillar-dot-support {
  background-color: var(--color-rainbow-green);
}

.pillar-dot-speak {
  background-color: var(--color-rainbow-blue);
}
</style>
