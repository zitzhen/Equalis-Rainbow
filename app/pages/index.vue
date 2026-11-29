<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()
</script>

<template>
  <div>
    <section class="relative overflow-hidden">
      <div class="pointer-events-none absolute -right-24 -top-24 w-[520px] opacity-70">
        <RainbowArc :width="520" faded />
      </div>

      <div class="mx-auto w-full max-w-5xl px-5 pb-16 pt-14 sm:pt-20">
        <p class="text-xs font-bold uppercase tracking-[0.22em] text-accent">
          {{ t('home.kicker') }}
        </p>

        <h1 class="mt-4 max-w-3xl text-4xl leading-[1.12] sm:text-5xl lg:text-6xl">
          {{ t('home.headlineLead') }}
          <span class="relative inline-block">
            <span class="relative z-10">{{ t('home.headlineAccent') }}</span>
            <BrushUnderline class="absolute -bottom-1 left-0 z-0" />
          </span>
        </h1>

        <p class="mt-6 max-w-2xl text-base leading-relaxed text-ink-soft sm:text-lg">
          {{ t('home.lead') }}
        </p>

        <div class="mt-8 flex flex-wrap items-center gap-3">
          <NuxtLink :to="localePath('/new')" class="btn-accent">
            {{ t('home.ctaPrimary') }}
          </NuxtLink>
          <NuxtLink :to="localePath('/')" class="btn-quiet">
            {{ t('home.ctaSecondary') }}
          </NuxtLink>
        </div>

        <p class="mt-4 text-sm text-ink-faint">
          {{ t('home.anonymousNote') }}
        </p>
      </div>
    </section>

    <section class="border-y border-ink/10 bg-paper-deep/50">
      <div class="mx-auto w-full max-w-5xl px-5 py-14">
        <h2 class="text-2xl">
          {{ t('home.pillarsTitle') }}
        </h2>
        <div class="mt-8">
          <ValuePillars />
        </div>
      </div>
    </section>

    <section class="mx-auto w-full max-w-5xl px-5 py-16">
      <blockquote class="max-w-3xl border-l-4 border-accent pl-5">
        <p class="font-display text-xl leading-snug sm:text-2xl">
          {{ t('home.quote') }}
        </p>
      </blockquote>
    </section>
  </div>
</template>
