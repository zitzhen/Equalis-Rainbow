<script setup lang="ts">
/**
 * The community's stand against discrimination against LGBT+ people. Shown on
 * the home page and the about page so the rainbow in the header, footer and
 * poster is backed by an explicit sentence rather than a colour alone.
 */
const { t } = useI18n()
const localePath = useLocalePath()

const themes = computed(() => [
  { key: 'orientation', color: 'var(--color-rainbow-red)' },
  { key: 'identity', color: 'var(--color-rainbow-green)' },
  { key: 'expression', color: 'var(--color-rainbow-violet)' },
])
</script>

<template>
  <section id="pride" class="relative overflow-hidden border-y border-ink/10 bg-paper-deep/55">
    <PrideStripes :thickness="5" />

    <div class="mx-auto grid w-full max-w-5xl gap-10 px-5 py-12 md:grid-cols-[1fr_auto] md:items-center md:py-14">
      <div>
        <p class="text-xs font-bold uppercase tracking-[0.22em] text-accent">
          {{ t('pride.eyebrow') }}
        </p>

        <h2 class="mt-3 max-w-2xl text-2xl leading-tight sm:text-3xl">
          {{ t('pride.title') }}
        </h2>

        <p class="mt-4 max-w-2xl text-base leading-relaxed text-ink-soft">
          {{ t('pride.body') }}
        </p>

        <ul class="mt-5 flex flex-wrap gap-2">
          <li
            v-for="theme in themes"
            :key="theme.key"
            class="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white/65 px-3 py-1 text-sm font-semibold"
          >
            <span
              class="h-2 w-2 rounded-full"
              :style="{ backgroundColor: theme.color }"
              aria-hidden="true"
            />
            {{ t(`pride.${theme.key}`) }}
          </li>
        </ul>

        <div class="mt-6">
          <NuxtLink :to="localePath('/guidelines')" class="btn-quiet text-sm">
            {{ t('pride.cta') }}
          </NuxtLink>
        </div>
      </div>

      <div class="hidden sm:block" aria-hidden="true">
        <div class="aspect-[3/2] w-36 -rotate-3 overflow-hidden rounded-lg border-2 border-ink/80 shadow-raised sm:w-44">
          <PrideStripes direction="vertical" />
        </div>
      </div>
    </div>

    <PrideStripes :thickness="5" />
  </section>
</template>
