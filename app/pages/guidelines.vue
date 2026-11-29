<script setup lang="ts">
const { t } = useI18n()

const sections = computed(() => [
  { title: t('guidelines.section1Title'), body: t('guidelines.section1Body') },
  { title: t('guidelines.section2Title'), body: t('guidelines.section2Body') },
  { title: t('guidelines.section3Title'), body: t('guidelines.section3Body') },
  { title: t('guidelines.section4Title'), body: t('guidelines.section4Body') },
  { title: t('guidelines.section5Title'), body: t('guidelines.section5Body') },
  { title: t('guidelines.section6Title'), body: t('guidelines.section6Body') },
])

useHead(() => ({
  title: `${t('guidelines.title')} · ${t('common.appName')}`,
  meta: [{ name: 'description', content: t('guidelines.lead') }],
}))
</script>

<template>
  <div class="mx-auto w-full max-w-3xl px-5 py-14">
    <h1 class="text-3xl sm:text-4xl">
      {{ t('guidelines.title') }}
    </h1>
    <p class="mt-4 text-base leading-relaxed text-ink-soft">
      {{ t('guidelines.lead') }}
    </p>

    <ol class="mt-10 space-y-8">
      <li v-for="(section, index) in sections" :key="section.title" class="flex gap-4">
        <span
          class="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-sm font-bold text-paper"
          aria-hidden="true"
        >
          {{ index + 1 }}
        </span>
        <div>
          <h2 class="text-xl">
            {{ section.title }}
          </h2>
          <p class="mt-2 text-sm leading-relaxed text-ink-soft">
            {{ section.body }}
          </p>
        </div>
      </li>
    </ol>

    <section class="card mt-12 p-6">
      <h2 class="text-lg">
        {{ t('guidelines.contactTitle') }}
      </h2>
      <p class="mt-2 text-sm text-ink-soft">
        {{ t('guidelines.contactBody') }}
      </p>
      <a
        href="https://github.com/zitzhen/Equalis-Rainbow/issues"
        rel="noopener noreferrer"
        class="btn-quiet mt-4 text-sm"
      >
        GitHub issues
      </a>
    </section>
  </div>
</template>
