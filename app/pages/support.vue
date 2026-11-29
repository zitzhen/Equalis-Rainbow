<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()

const regions = computed(() => [
  { title: t('support.cnTitle'), body: t('support.cnBody') },
  { title: t('support.hkTitle'), body: t('support.hkBody') },
  { title: t('support.twTitle'), body: t('support.twBody') },
  { title: t('support.ptTitle'), body: t('support.ptBody') },
  { title: t('support.jpTitle'), body: t('support.jpBody') },
])

useHead(() => ({
  title: `${t('support.title')} · ${t('common.appName')}`,
  meta: [{ name: 'description', content: t('support.lead') }],
}))
</script>

<template>
  <div class="mx-auto w-full max-w-3xl px-5 py-14">
    <h1 class="text-3xl sm:text-4xl">
      {{ t('support.title') }}
    </h1>
    <p class="mt-4 text-base leading-relaxed text-ink-soft">
      {{ t('support.lead') }}
    </p>

    <section class="mt-8 rounded-lg border-2 border-accent bg-accent/5 p-5">
      <h2 class="text-lg text-accent">
        {{ t('support.emergencyTitle') }}
      </h2>
      <p class="mt-2 text-sm leading-relaxed">
        {{ t('support.emergencyBody') }}
      </p>
    </section>

    <h2 class="mt-12 text-2xl">
      {{ t('support.regionTitle') }}
    </h2>

    <dl class="mt-5 space-y-5">
      <div v-for="region in regions" :key="region.title" class="card p-5">
        <dt class="font-display text-base">
          {{ region.title }}
        </dt>
        <dd class="mt-2 text-sm leading-relaxed text-ink-soft">
          {{ region.body }}
        </dd>
      </div>
    </dl>

    <section class="mt-8">
      <h2 class="text-lg">
        {{ t('support.globalTitle') }}
      </h2>
      <p class="mt-2 text-sm leading-relaxed text-ink-soft">
        {{ t('support.globalBody') }}
      </p>
    </section>

    <p class="mt-10 border-t border-ink/10 pt-5 text-xs leading-relaxed text-ink-faint">
      {{ t('support.disclaimer') }}
    </p>

    <NuxtLink :to="localePath('/guidelines')" class="btn-quiet mt-8 text-sm">
      {{ t('nav.guidelines') }}
    </NuxtLink>
  </div>
</template>
