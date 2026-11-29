<script setup lang="ts">
import { CONTENT_LANGUAGES, LANGUAGE_LABELS, contentLanguageForLocale, type ContentLanguage } from '~~/shared/languages'
import type { PostKind } from '~~/shared/posts'

const { t, locale } = useI18n()
const localePath = useLocalePath()
const { isSignedIn, isAnonymous, signInAnonymously, refresh } = useSession()

const title = ref('')
const body = ref('')
const kind = ref<PostKind>('story')
const images = ref<string[]>([])
const language = ref<ContentLanguage>(contentLanguageForLocale(locale.value) ?? 'zh-cn')

const pending = ref(false)
const errorMessage = ref('')
const sessionExpired = ref(false)

const kinds = computed(() => [
  { value: 'story' as PostKind, label: t('post.kindStory') },
  { value: 'question' as PostKind, label: t('post.kindQuestion') },
  { value: 'resource' as PostKind, label: t('post.kindResource') },
])

const bodyLength = computed(() => body.value.trim().length)

async function startAnonymously() {
  pending.value = true
  errorMessage.value = ''
  try {
    await signInAnonymously()
  }
  catch {
    errorMessage.value = t('auth.errorGeneric')
  }
  finally {
    pending.value = false
  }
}

async function publish() {
  if (!isSignedIn.value) {
    errorMessage.value = t('errors.unauthorized')
    return
  }

  errorMessage.value = ''
  sessionExpired.value = false
  pending.value = true

  try {
    const result = await $fetch<{ id: string }>('/api/posts', {
      method: 'POST',
      body: {
        title: title.value,
        body: body.value,
        language: language.value,
        kind: kind.value,
        images: images.value,
      },
    })

    await navigateTo(localePath(`/posts/${result.id}`))
  }
  catch (error) {
    const status = (error as { statusCode?: number }).statusCode
    const message = (error as { statusMessage?: string }).statusMessage

    if (status === 401) {
      // The browser believed it was signed in but the server did not recognise
      // the session: the cookie expired, or the person switched browsers. Say so
      // and offer a way back in instead of a bare "sign in to continue".
      sessionExpired.value = true
      await refresh()
      return
    }

    errorMessage.value = status === 429
      ? t('errors.rateLimited')
      : (message || t('errors.serverBody'))
  }
  finally {
    pending.value = false
  }
}

useHead({ title: () => `${t('post.newTitle')} · ${t('common.appName')}` })
</script>

<template>
  <div class="mx-auto w-full max-w-3xl px-5 py-12">
    <h1 class="text-3xl sm:text-4xl">
      {{ t('post.newTitle') }}
    </h1>
    <p class="mt-3 max-w-2xl text-sm leading-relaxed text-ink-soft">
      {{ t('post.newLead') }}
    </p>

    <p class="mt-5 rounded-lg border border-accent/30 bg-accent/5 p-4 text-sm leading-relaxed text-ink-soft">
      {{ t('post.guidelinesNotice') }}
    </p>

    <div v-if="!isSignedIn" class="card mt-6 p-6">
      <template v-if="sessionExpired">
        <p class="font-display text-base text-accent">
          {{ t('auth.sessionExpiredTitle') }}
        </p>
        <p class="mt-1.5 text-sm leading-relaxed text-ink-soft">
          {{ t('auth.sessionExpiredBody') }}
        </p>
      </template>
      <template v-else>
        <p class="font-display text-base">
          {{ t('auth.anonymousTitle') }}
        </p>
        <p class="mt-1.5 text-sm text-ink-soft">
          {{ t('auth.anonymousLead') }}
        </p>
      </template>

      <div class="mt-4 flex flex-wrap gap-3">
        <button type="button" class="btn-accent text-sm" :disabled="pending" @click="startAnonymously">
          {{ t('auth.continueAnonymously') }}
        </button>
        <NuxtLink :to="localePath('/login')" class="btn-quiet text-sm">
          {{ sessionExpired ? t('auth.signInAgain') : t('auth.signIn') }}
        </NuxtLink>
      </div>
    </div>

    <form v-else class="mt-8 space-y-5" @submit.prevent="publish">
      <div>
        <label for="post-title" class="text-sm font-semibold">{{ t('post.fieldTitle') }}</label>
        <input
          id="post-title"
          v-model="title"
          type="text"
          maxlength="120"
          class="field mt-1"
          :placeholder="t('post.fieldTitleHint')"
        >
      </div>

      <div>
        <label for="post-body" class="text-sm font-semibold">{{ t('post.fieldBody') }}</label>
        <textarea
          id="post-body"
          v-model="body"
          required
          minlength="10"
          maxlength="8000"
          rows="10"
          class="field mt-1 resize-y leading-relaxed"
          :placeholder="t('post.fieldBodyHint')"
        />
        <p class="mt-1 text-xs text-ink-faint">
          {{ bodyLength }} / 8000
        </p>
      </div>

      <fieldset>
        <legend class="text-sm font-semibold">{{ t('post.fieldLanguage') }}</legend>
        <p class="mt-0.5 text-xs text-ink-faint">{{ t('post.fieldLanguageHint') }}</p>
        <div class="mt-2 flex flex-wrap gap-2">
          <button
            v-for="code in CONTENT_LANGUAGES"
            :key="code"
            type="button"
            class="rounded-full border px-3 py-1.5 text-sm"
            :class="language === code ? 'border-ink bg-ink text-paper' : 'border-ink/20 text-ink-soft'"
            :aria-pressed="language === code"
            @click="language = code"
          >
            {{ LANGUAGE_LABELS[code] }}
          </button>
        </div>
      </fieldset>

      <ImageUploader v-model="images" />

      <fieldset>
        <legend class="text-sm font-semibold">{{ t('post.fieldKind') }}</legend>
        <div class="mt-2 flex flex-wrap gap-2">
          <button
            v-for="option in kinds"
            :key="option.value"
            type="button"
            class="rounded-full border px-3 py-1.5 text-sm"
            :class="kind === option.value ? 'border-ink bg-ink text-paper' : 'border-ink/20 text-ink-soft'"
            :aria-pressed="kind === option.value"
            @click="kind = option.value"
          >
            {{ option.label }}
          </button>
        </div>
      </fieldset>

      <p v-if="isAnonymous" class="text-sm text-ink-faint">
        {{ t('post.anonymousAuthor') }} · {{ t('auth.anonymousLead') }}
      </p>

      <div v-if="sessionExpired" role="alert" class="rounded-lg border border-accent/40 bg-accent/5 p-4">
        <p class="text-sm font-semibold text-accent">
          {{ t('auth.sessionExpiredTitle') }}
        </p>
        <p class="mt-1.5 text-sm leading-relaxed text-ink-soft">
          {{ t('auth.sessionExpiredBody') }}
        </p>
        <NuxtLink
          :to="localePath('/login')"
          class="btn-accent mt-3 text-sm"
        >
          {{ t('auth.signInAgain') }}
        </NuxtLink>
      </div>

      <p v-else-if="errorMessage" role="alert" class="text-sm font-semibold text-accent">
        {{ errorMessage }}
      </p>

      <div class="flex flex-wrap items-center gap-3">
        <button type="submit" class="btn-accent" :disabled="pending">
          {{ pending ? t('post.publishing') : t('post.publish') }}
        </button>
        <NuxtLink :to="localePath('/')" class="btn-quiet text-sm">
          {{ t('common.cancel') }}
        </NuxtLink>
      </div>
    </form>
  </div>
</template>
