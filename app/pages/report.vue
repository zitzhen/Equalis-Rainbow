<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()
const route = useRoute()
const { isSignedIn, signInAnonymously } = useSession()

const targetType = computed(() => (route.query.target === 'comment' ? 'comment' : 'post'))
const targetId = computed(() => (typeof route.query.id === 'string' ? route.query.id : ''))

const reason = ref('hate')
const detail = ref('')
const pending = ref(false)
const submitted = ref(false)
const errorMessage = ref('')

const reasons = computed(() => [
  { value: 'hate', label: t('report.reasonHate') },
  { value: 'harassment', label: t('report.reasonHarassment') },
  { value: 'privacy', label: t('report.reasonPrivacy') },
  { value: 'spam', label: t('report.reasonSpam') },
  { value: 'other', label: t('report.reasonOther') },
])

async function submit() {
  errorMessage.value = ''
  pending.value = true

  try {
    if (!isSignedIn.value) {
      await signInAnonymously()
    }

    await $fetch('/api/reports', {
      method: 'POST',
      body: {
        targetType: targetType.value,
        targetId: targetId.value,
        reason: reason.value,
        detail: detail.value,
      },
    })

    submitted.value = true
  }
  catch (error) {
    const status = (error as { statusCode?: number }).statusCode
    errorMessage.value = status === 429 ? t('errors.rateLimited') : t('errors.serverBody')
  }
  finally {
    pending.value = false
  }
}

useHead({ title: () => `${t('report.title')} · ${t('common.appName')}` })
</script>

<template>
  <div class="mx-auto w-full max-w-xl px-5 py-14">
    <template v-if="submitted">
      <h1 class="text-3xl">
        {{ t('report.thanksTitle') }}
      </h1>
      <p class="mt-3 text-sm text-ink-soft">
        {{ t('report.thanksBody') }}
      </p>
      <NuxtLink
        v-if="targetType === 'post' && targetId"
        :to="localePath(`/posts/${targetId}`)"
        class="btn-ink mt-6 text-sm"
      >
        {{ t('report.backToPost') }}
      </NuxtLink>
      <NuxtLink v-else :to="localePath('/')" class="btn-quiet mt-6 text-sm">
        {{ t('errors.backHome') }}
      </NuxtLink>
    </template>

    <template v-else>
      <h1 class="text-3xl">
        {{ t('report.title') }}
      </h1>
      <p class="mt-2 text-sm text-ink-soft">
        {{ t('report.lead') }}
      </p>

      <form class="mt-8 space-y-5" @submit.prevent="submit">
        <fieldset>
          <legend class="text-sm font-semibold">{{ t('report.reason') }}</legend>
          <div class="mt-2 space-y-2">
            <label
              v-for="option in reasons"
              :key="option.value"
              class="flex cursor-pointer items-center gap-2.5 rounded-lg border border-ink/15 px-3 py-2.5 text-sm has-checked:border-ink has-checked:bg-ink/5"
            >
              <input v-model="reason" type="radio" :value="option.value" name="reason" class="accent-ink">
              <span>{{ option.label }}</span>
            </label>
          </div>
        </fieldset>

        <div>
          <label for="report-detail" class="text-sm font-semibold">{{ t('report.detail') }}</label>
          <textarea
            id="report-detail"
            v-model="detail"
            rows="4"
            maxlength="1000"
            class="field mt-1 resize-y"
            :placeholder="t('report.detailHint')"
          />
        </div>

        <p v-if="errorMessage" role="alert" class="text-sm font-semibold text-accent">
          {{ errorMessage }}
        </p>

        <div class="flex flex-wrap gap-3">
          <button type="submit" class="btn-accent" :disabled="pending || !targetId">
            {{ pending ? t('common.loading') : t('report.submit') }}
          </button>
          <NuxtLink :to="localePath('/')" class="btn-quiet text-sm">
            {{ t('common.cancel') }}
          </NuxtLink>
        </div>
      </form>
    </template>
  </div>
</template>
