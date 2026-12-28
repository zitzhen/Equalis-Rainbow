<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()

useHead(() => ({
  title: `${t('about.title')} · ${t('common.appName')}`,
  meta: [{ name: 'description', content: t('about.lead') }],
}))
</script>

<template>
  <div>
    <div class="mx-auto w-full max-w-3xl px-5 py-14">
      <h1 class="text-3xl sm:text-4xl">
        {{ t('about.title') }}
      </h1>

      <p class="mt-4 text-base leading-relaxed text-ink-soft">
        {{ t('about.lead') }}
      </p>

      <div class="prose-community mt-8 space-y-4">
        <p>{{ t('about.body1') }}</p>
        <p>{{ t('about.body2') }}</p>
        <p>{{ t('about.body3') }}</p>
      </div>
    </div>

    <PrideStatement />

    <div class="mx-auto w-full max-w-3xl px-5 py-14">
      <ValuePillars />

      <section class="mt-12 grid gap-5 sm:grid-cols-3">
        <div class="card p-5">
          <h2 class="text-base">
            {{ t('about.stackTitle') }}
          </h2>
          <p class="mt-2 text-sm leading-relaxed text-ink-soft">
            {{ t('about.stackBody') }}
          </p>
        </div>
        <div class="card p-5">
          <h2 class="text-base">
            {{ t('about.licenseTitle') }}
          </h2>
          <p class="mt-2 text-sm leading-relaxed text-ink-soft">
            {{ t('about.licenseBody') }}
          </p>
        </div>
        <div class="card p-5">
          <h2 class="text-base">
            {{ t('about.contributeTitle') }}
          </h2>
          <p class="mt-2 text-sm leading-relaxed text-ink-soft">
            {{ t('about.contributeBody') }}
          </p>
        </div>
      </section>

      <div class="mt-10 flex flex-wrap gap-3">
        <NuxtLink :to="localePath('/guidelines')" class="btn-ink text-sm">
          {{ t('nav.guidelines') }}
        </NuxtLink>
        <NuxtLink :to="localePath('/support')" class="btn-quiet text-sm">
          {{ t('nav.support') }}
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
