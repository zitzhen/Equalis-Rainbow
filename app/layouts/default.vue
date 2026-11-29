<script setup lang="ts">
const { t } = useI18n()
const config = useRuntimeConfig()
const route = useRoute()

const head = useLocaleHead({ dir: true, lang: true, seo: true })

// The i18n module builds hreflang links from its static `baseUrl`, but the
// deployed origin is only known at runtime, so the canonical URL is composed
// from the public runtime config instead.
const canonicalUrl = computed(() => new URL(route.fullPath, config.public.siteUrl).toString())

// hreflang links must be absolute URLs for search engines to use them, so every
// relative href produced by the i18n module is resolved against the site origin.
const alternateLinks = computed(() =>
  (head.value.link ?? [])
    .filter(link => 'hreflang' in link && link.hreflang)
    .map(link => ({
      ...link,
      href: new URL(String(link.href), config.public.siteUrl).toString(),
    })),
)

useHead(() => ({
  htmlAttrs: {
    lang: head.value.htmlAttrs?.lang,
    dir: head.value.htmlAttrs?.dir,
  },
  link: [
    ...alternateLinks.value,
    { rel: 'canonical', href: canonicalUrl.value },
    { rel: 'preload', as: 'image', href: '/og-image.png' },
  ],
  meta: [
    ...(head.value.meta ?? []).filter(meta => meta.property !== 'og:url'),
    // The i18n module emits a relative og:url; social platforms need an absolute one.
    { property: 'og:url', content: canonicalUrl.value },
    { property: 'og:image', content: `${config.public.siteUrl}/og-image.png` },
    { name: 'twitter:card', content: 'summary_large_image' },
  ],
}))
</script>

<template>
  <div class="flex min-h-screen flex-col">
    <a
      href="#main"
      class="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-paper"
    >
      {{ t('nav.home') }}
    </a>

    <AppHeader />

    <main id="main" class="flex-1">
      <slot />
    </main>

    <AppFooter />
  </div>
</template>
