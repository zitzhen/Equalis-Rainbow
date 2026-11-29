<script setup lang="ts">
import { LANGUAGE_LABELS } from '~~/shared/languages'
import type { PostDetail } from '~~/shared/posts'

const { t, d } = useI18n()
const localePath = useLocalePath()
const route = useRoute()

const postId = computed(() => String(route.params.id))

const { data: post, error } = await useFetch<PostDetail>(() => `/api/posts/${postId.value}`)

if (error.value || !post.value) {
  throw createError({ statusCode: 404, statusMessage: 'Post not found', fatal: true })
}

const authorLabel = computed(() =>
  post.value?.author.isAnonymous
    ? t('post.anonymousAuthor')
    : (post.value?.author.name ?? t('post.anonymousAuthor')),
)

function formatDate(iso: string) {
  return d(new Date(iso), 'long')
}

useHead(() => ({
  title: post.value?.title
    ? `${post.value.title} · ${t('common.appName')}`
    : t('common.appName'),
  meta: post.value
    ? [{ name: 'description', content: post.value.excerpt }]
    : [],
}))
</script>

<template>
  <article v-if="post" class="mx-auto w-full max-w-3xl px-5 py-12">
    <NuxtLink :to="localePath('/')" class="text-sm font-semibold text-ink-soft hover:underline">
      ← {{ t('post.backToList') }}
    </NuxtLink>

    <header class="mt-6">
      <div class="flex flex-wrap items-center gap-2 text-xs text-ink-faint">
        <span class="rounded-full bg-ink/8 px-2 py-0.5 font-semibold">
          {{ LANGUAGE_LABELS[post.language] ?? post.language }}
        </span>
        <span>{{ authorLabel }}</span>
        <span aria-hidden="true">·</span>
        <time :datetime="post.createdAt">{{ formatDate(post.createdAt) }}</time>
      </div>

      <h1 v-if="post.title" class="mt-3 text-3xl leading-tight sm:text-4xl">
        {{ post.title }}
      </h1>

      <p class="mt-4 whitespace-pre-line text-base leading-relaxed text-ink-soft">
        {{ post.body }}
      </p>

      <ul v-if="post.images.length" class="mt-6 grid gap-3 sm:grid-cols-2">
        <li v-for="image in post.images" :key="image.id">
          <img
            :src="image.url"
            :alt="post.title ?? t('post.readStory')"
            loading="lazy"
            class="w-full rounded-lg border border-ink/10 object-cover"
          >
        </li>
      </ul>
    </header>

    <footer class="mt-8 flex flex-wrap items-center gap-3 border-t border-ink/10 pt-5">
      <ReactionButton
        :post-id="post.id"
        :count="post.hugCount"
        :active="post.hasHugged"
      />
      <NuxtLink
        :to="localePath(`/report?target=post&id=${post.id}`)"
        class="btn-quiet text-sm"
      >
        {{ t('post.report') }}
      </NuxtLink>
    </footer>

    <CommentSection :post-id="post.id" />
  </article>
</template>
