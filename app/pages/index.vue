<script setup lang="ts">
import { LANGUAGE_LABELS, type ContentLanguage } from '~~/shared/languages'
import type { PostListResponse, PostSummary } from '~~/shared/posts'

const { t, locale, d } = useI18n()
const localePath = useLocalePath()

const activeLanguage = ref<ContentLanguage | null>(null)

const { data, pending, refresh } = await useFetch<PostListResponse>('/api/posts', {
  query: computed(() => (activeLanguage.value ? { language: activeLanguage.value } : {})),
  default: () => ({ posts: [], nextCursor: null }),
})

const posts = computed<PostSummary[]>(() => data.value?.posts ?? [])
const nextCursor = ref<string | null>(null)
const loadingMore = ref(false)

watch(data, (value) => {
  nextCursor.value = value?.nextCursor ?? null
}, { immediate: true })

const filters = computed(() => [
  { code: null as ContentLanguage | null, label: t('home.allLanguages') },
  ...(Object.keys(LANGUAGE_LABELS) as ContentLanguage[]).map(code => ({
    code,
    label: LANGUAGE_LABELS[code],
  })),
])

function authorLabel(post: PostSummary) {
  return post.author.isAnonymous ? t('post.anonymousAuthor') : (post.author.name ?? t('post.anonymousAuthor'))
}

function formatDate(iso: string) {
  return d(new Date(iso), 'short')
}

async function loadMore() {
  if (!nextCursor.value || loadingMore.value) return

  loadingMore.value = true
  try {
    const page = await $fetch<PostListResponse>('/api/posts', {
      query: {
        cursor: nextCursor.value,
        ...(activeLanguage.value ? { language: activeLanguage.value } : {}),
      },
    })

    data.value = {
      posts: [...(data.value?.posts ?? []), ...page.posts],
      nextCursor: page.nextCursor,
    }
    nextCursor.value = page.nextCursor
  }
  finally {
    loadingMore.value = false
  }
}

async function selectLanguage(code: ContentLanguage | null) {
  activeLanguage.value = code
  await refresh()
}

useHead(() => ({
  title: t('common.appName'),
  meta: [{ name: 'description', content: t('home.lead') }],
  htmlAttrs: { lang: locale.value },
}))
</script>

<template>
  <div>
    <section class="relative overflow-hidden">
      <div class="pointer-events-none absolute -right-24 -top-24 w-[520px] opacity-90">
        <RainbowArc :width="520" faded />
      </div>

      <div class="mx-auto w-full max-w-5xl px-5 pb-12 pt-14 sm:pt-20">
        <p class="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white/70 px-3 py-1 text-xs font-bold text-ink">
          <span
            class="inline-flex h-3.5 w-5 shrink-0 overflow-hidden rounded-[2px] border border-ink/20"
            aria-hidden="true"
          >
            <PrideStripes direction="vertical" />
          </span>
          {{ t('pride.badge') }}
        </p>

        <p class="mt-4 text-xs font-bold uppercase tracking-[0.22em] text-accent">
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
          <a href="#stories" class="btn-quiet">
            {{ t('home.ctaSecondary') }}
          </a>
        </div>

        <p class="mt-4 text-sm text-ink-faint">
          {{ t('home.anonymousNote') }}
        </p>
      </div>
    </section>

    <PrideStatement />

    <section id="stories" class="mx-auto w-full max-w-5xl scroll-mt-20 px-5 py-12">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 class="text-2xl">
            {{ t('home.latestTitle') }}
          </h2>
          <p class="mt-1 text-sm text-ink-soft">
            {{ t('home.latestLead') }}
          </p>
        </div>
      </div>

      <div class="mt-6 flex flex-wrap gap-2" :aria-label="t('home.filterLabel')">
        <button
          v-for="filter in filters"
          :key="filter.code ?? 'all'"
          type="button"
          class="rounded-full border px-3 py-1.5 text-sm transition-colors"
          :class="activeLanguage === filter.code
            ? 'border-ink bg-ink text-paper'
            : 'border-ink/20 text-ink-soft hover:border-ink/50'"
          :aria-pressed="activeLanguage === filter.code"
          @click="selectLanguage(filter.code)"
        >
          {{ filter.label }}
        </button>
      </div>

      <div v-if="pending" class="mt-8 text-sm text-ink-faint">
        {{ t('common.loading') }}
      </div>

      <div v-else-if="posts.length === 0" class="card mt-8 p-8 text-center">
        <p class="font-display text-lg">
          {{ t('home.emptyTitle') }}
        </p>
        <p class="mt-2 text-sm text-ink-soft">
          {{ t('home.emptyBody') }}
        </p>
        <NuxtLink :to="localePath('/new')" class="btn-accent mt-5 text-sm">
          {{ t('home.emptyCta') }}
        </NuxtLink>
      </div>

      <ul v-else class="mt-8 space-y-4">
        <li v-for="post in posts" :key="post.id">
          <article class="card pride-card p-5 transition-shadow hover:shadow-raised">
            <div class="flex flex-wrap items-center gap-2 text-xs text-ink-faint">
              <span class="rounded-full bg-ink/8 px-2 py-0.5 font-semibold">
                {{ LANGUAGE_LABELS[post.language] ?? post.language }}
              </span>
              <span>{{ authorLabel(post) }}</span>
              <span aria-hidden="true">·</span>
              <time :datetime="post.createdAt">{{ formatDate(post.createdAt) }}</time>
            </div>

            <h3 class="mt-2.5 text-xl leading-snug">
              <NuxtLink :to="localePath(`/posts/${post.id}`)" class="hover:underline">
                {{ post.title || post.excerpt.slice(0, 60) }}
              </NuxtLink>
            </h3>

            <p class="mt-2 text-sm leading-relaxed text-ink-soft">
              {{ post.excerpt }}
            </p>

            <div class="mt-4 flex flex-wrap items-center gap-4 text-sm text-ink-faint">
              <span>{{ t('post.supportCount', { count: post.hugCount }) }}</span>
              <span>{{ post.commentCount }} {{ t('post.commentsTitle') }}</span>
              <NuxtLink
                :to="localePath(`/posts/${post.id}`)"
                class="ml-auto font-semibold text-ink underline-offset-4 hover:underline"
              >
                {{ t('post.readStory') }}
              </NuxtLink>
            </div>
          </article>
        </li>
      </ul>

      <div v-if="nextCursor" class="mt-8 text-center">
        <button type="button" class="btn-quiet" :disabled="loadingMore" @click="loadMore">
          {{ loadingMore ? t('common.loading') : t('common.retry') }}
        </button>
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
      <blockquote class="pride-rule max-w-3xl pl-5">
        <p class="font-display text-xl leading-snug sm:text-2xl">
          {{ t('home.quote') }}
        </p>
      </blockquote>
    </section>
  </div>
</template>
