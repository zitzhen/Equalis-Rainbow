<script setup lang="ts">
import type { ReportRow } from '~~/shared/moderation'

const { t, d } = useI18n()
const localePath = useLocalePath()
const { isModerator } = useSession()

const { data, refresh } = await useFetch<{ reports: ReportRow[] }>('/api/admin/reports', {
  default: () => ({ reports: [] }),
  // A moderator without the role gets a 403; the page then shows the notice
  // instead of an error page.
  immediate: isModerator.value,
})

const reports = computed(() => data.value?.reports ?? [])
const pending = ref(false)

async function setPostStatus(postId: string, status: 'published' | 'hidden') {
  pending.value = true
  try {
    await $fetch(`/api/admin/posts/${postId}/status`, {
      method: 'POST',
      body: { status },
    })
    await refresh()
  }
  finally {
    pending.value = false
  }
}

async function resolve(reportId: string) {
  pending.value = true
  try {
    await $fetch(`/api/admin/reports/${reportId}`, {
      method: 'POST',
      body: { status: 'resolved' },
    })
    await refresh()
  }
  finally {
    pending.value = false
  }
}

useHead(() => ({
  title: `${t('admin.title')} · ${t('common.appName')}`,
  meta: [{ name: 'robots', content: 'noindex' }],
}))
</script>

<template>
  <div class="mx-auto w-full max-w-4xl px-5 py-12">
    <template v-if="!isModerator">
      <h1 class="text-3xl">
        {{ t('admin.noAccessTitle') }}
      </h1>
      <p class="mt-3 text-sm text-ink-soft">
        {{ t('admin.noAccessBody') }}
      </p>
      <NuxtLink :to="localePath('/')" class="btn-quiet mt-6 text-sm">
        {{ t('errors.backHome') }}
      </NuxtLink>
    </template>

    <template v-else>
      <h1 class="text-3xl">
        {{ t('admin.title') }}
      </h1>
      <p class="mt-2 text-sm text-ink-soft">
        {{ t('admin.lead') }}
      </p>

      <p v-if="!reports.length" class="card mt-8 p-6 text-sm text-ink-soft">
        {{ t('admin.empty') }}
      </p>

      <ul v-else class="mt-8 space-y-3">
        <li v-for="report in reports" :key="report.id" class="card p-5">
          <div class="flex flex-wrap items-center gap-2 text-xs text-ink-faint">
            <span class="rounded-full bg-accent/10 px-2 py-0.5 font-semibold text-accent">
              {{ report.reason }}
            </span>
            <span>{{ report.status === 'open' ? t('admin.open') : t('admin.resolved') }}</span>
            <span aria-hidden="true">·</span>
            <time :datetime="report.createdAt">{{ d(new Date(report.createdAt), 'short') }}</time>
          </div>

          <p class="mt-2 text-sm leading-relaxed text-ink-soft">
            {{ report.preview }}
          </p>

          <p v-if="report.detail" class="mt-2 border-l-2 border-ink/15 pl-3 text-sm text-ink-faint">
            {{ report.detail }}
          </p>

          <div class="mt-4 flex flex-wrap gap-2">
            <NuxtLink
              :to="localePath(`/posts/${report.targetId}`)"
              class="btn-quiet text-xs"
            >
              {{ t('post.readStory') }}
            </NuxtLink>
            <button
              type="button"
              class="btn-quiet text-xs"
              :disabled="pending"
              @click="setPostStatus(report.targetId, report.targetStatus === 'hidden' ? 'published' : 'hidden')"
            >
              {{ report.targetStatus === 'hidden' ? t('admin.restorePost') : t('admin.hidePost') }}
            </button>
            <button
              v-if="report.status === 'open'"
              type="button"
              class="btn-ink text-xs"
              :disabled="pending"
              @click="resolve(report.id)"
            >
              {{ t('admin.markResolved') }}
            </button>
          </div>
        </li>
      </ul>
    </template>
  </div>
</template>
