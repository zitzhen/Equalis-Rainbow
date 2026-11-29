<script setup lang="ts">
import type { CommentView } from '~~/shared/posts'

const props = defineProps<{ postId: string }>()

const { t, d } = useI18n()
const localePath = useLocalePath()
const { isSignedIn, signInAnonymously } = useSession()

const { data, refresh } = await useFetch<{ comments: CommentView[] }>(
  () => `/api/posts/${props.postId}/comments`,
  { default: () => ({ comments: [] }) },
)

const comments = computed(() => data.value?.comments ?? [])

const body = ref('')
const pending = ref(false)
const errorMessage = ref('')

function authorLabel(comment: CommentView) {
  return comment.author.isAnonymous
    ? t('post.anonymousAuthor')
    : (comment.author.name ?? t('post.anonymousAuthor'))
}

async function submit() {
  if (!isSignedIn.value) {
    await signInAnonymously()
  }

  errorMessage.value = ''
  pending.value = true

  try {
    await $fetch(`/api/posts/${props.postId}/comments`, {
      method: 'POST',
      body: { body: body.value },
    })
    body.value = ''
    await refresh()
  }
  catch (error) {
    const status = (error as { statusCode?: number }).statusCode
    errorMessage.value = status === 429 ? t('errors.rateLimited') : t('errors.serverBody')
  }
  finally {
    pending.value = false
  }
}

async function remove(comment: CommentView) {
  pending.value = true
  try {
    await $fetch(`/api/comments/${comment.id}`, { method: 'DELETE' })
    await refresh()
  }
  finally {
    pending.value = false
  }
}
</script>

<template>
  <section class="mt-12 border-t border-ink/10 pt-8">
    <h2 class="text-xl">
      {{ t('post.commentsTitle') }}
      <span class="ml-1 text-sm font-normal text-ink-faint">({{ comments.length }})</span>
    </h2>

    <ul v-if="comments.length" class="mt-5 space-y-4">
      <li v-for="comment in comments" :key="comment.id" class="card p-4">
        <div class="flex flex-wrap items-center gap-2 text-xs text-ink-faint">
          <span class="font-semibold text-ink">{{ authorLabel(comment) }}</span>
          <span aria-hidden="true">·</span>
          <time :datetime="comment.createdAt">{{ d(new Date(comment.createdAt), 'short') }}</time>
          <button
            v-if="comment.canDelete"
            type="button"
            class="ml-auto underline-offset-2 hover:underline"
            :disabled="pending"
            @click="remove(comment)"
          >
            {{ t('common.delete') }}
          </button>
        </div>
        <p class="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink-soft">
          {{ comment.body }}
        </p>
      </li>
    </ul>

    <p v-else class="mt-4 text-sm text-ink-faint">
      {{ t('post.commentEmpty') }}
    </p>

    <form class="mt-6" @submit.prevent="submit">
      <label for="comment-body" class="sr-only">{{ t('post.commentsTitle') }}</label>
      <textarea
        id="comment-body"
        v-model="body"
        required
        maxlength="2000"
        rows="3"
        class="field resize-y"
        :placeholder="t('post.commentPlaceholder')"
      />

      <p v-if="errorMessage" role="alert" class="mt-2 text-sm font-semibold text-accent">
        {{ errorMessage }}
      </p>

      <div class="mt-3 flex flex-wrap items-center gap-3">
        <button type="submit" class="btn-ink text-sm" :disabled="pending || !body.trim()">
          {{ pending ? t('common.loading') : t('post.commentSubmit') }}
        </button>
        <p v-if="!isSignedIn" class="text-xs text-ink-faint">
          {{ t('post.signInToInteract') }} ·
          <NuxtLink :to="localePath('/login')" class="underline underline-offset-2">
            {{ t('auth.signIn') }}
          </NuxtLink>
        </p>
      </div>
    </form>
  </section>
</template>
