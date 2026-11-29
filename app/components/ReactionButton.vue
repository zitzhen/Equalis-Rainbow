<script setup lang="ts">
const props = defineProps<{
  postId: string
  count: number
  active: boolean
}>()

const { t } = useI18n()
const { isSignedIn, signInAnonymously } = useSession()

const pending = ref(false)
const localCount = ref(props.count)
const localActive = ref(props.active)

watch(() => props.count, (value) => {
  localCount.value = value
})
watch(() => props.active, (value) => {
  localActive.value = value
})

async function toggle() {
  if (pending.value) return

  pending.value = true
  try {
    // Hugging is a small act of support, so a signed-out reader is given an
    // anonymous identity instead of a sign-up form.
    if (!isSignedIn.value) {
      await signInAnonymously()
    }

    const result = await $fetch<{ hasHugged: boolean, count: number }>(
      `/api/posts/${props.postId}/reactions`,
      { method: 'POST' },
    )

    localActive.value = result.hasHugged
    localCount.value = result.count
  }
  finally {
    pending.value = false
  }
}
</script>

<template>
  <button
    type="button"
    class="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition-colors"
    :class="localActive
      ? 'border-accent bg-accent text-white'
      : 'border-ink/25 text-ink hover:border-ink/60'"
    :aria-pressed="localActive"
    :disabled="pending"
    @click="toggle"
  >
    <span aria-hidden="true">🤍</span>
    <span>{{ t('post.support') }}</span>
    <span class="tabular-nums opacity-80">{{ localCount }}</span>
  </button>
</template>
