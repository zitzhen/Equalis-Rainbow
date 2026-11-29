<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()
const { user, isSignedIn, isAnonymous, isModerator, signOut, refresh } = useSession()

const pending = ref(false)
const confirming = ref(false)
const deleted = ref(false)
const errorMessage = ref('')

async function handleSignOut() {
  pending.value = true
  try {
    await signOut()
    await navigateTo(localePath('/'))
  }
  finally {
    pending.value = false
  }
}

async function deleteAccount() {
  pending.value = true
  errorMessage.value = ''

  try {
    await $fetch('/api/me', { method: 'DELETE' })
    deleted.value = true
    confirming.value = false
    await refresh()
  }
  catch {
    errorMessage.value = t('auth.errorGeneric')
  }
  finally {
    pending.value = false
  }
}

useHead(() => ({
  title: `${t('nav.settings')} · ${t('common.appName')}`,
  meta: [{ name: 'robots', content: 'noindex' }],
}))
</script>

<template>
  <div class="mx-auto w-full max-w-2xl px-5 py-14">
    <h1 class="text-3xl">
      {{ t('nav.settings') }}
    </h1>

    <div v-if="deleted" class="card mt-8 p-6">
      <p class="font-display text-lg">
        {{ t('auth.deleteDone') }}
      </p>
      <NuxtLink :to="localePath('/')" class="btn-quiet mt-4 text-sm">
        {{ t('errors.backHome') }}
      </NuxtLink>
    </div>

    <div v-else-if="!isSignedIn" class="card mt-8 p-6">
      <p class="text-sm text-ink-soft">
        {{ t('auth.anonymousLead') }}
      </p>
      <NuxtLink :to="localePath('/login')" class="btn-ink mt-4 text-sm">
        {{ t('auth.signIn') }}
      </NuxtLink>
    </div>

    <template v-else>
      <section class="card mt-8 p-6">
        <p class="text-xs uppercase tracking-widest text-ink-faint">
          {{ t('auth.signedInAs') }}
        </p>
        <p class="mt-2 font-display text-xl">
          {{ isAnonymous ? t('post.anonymousAuthor') : user?.name }}
        </p>
        <p v-if="!isAnonymous" class="mt-1 text-sm text-ink-soft">
          {{ user?.email }}
        </p>
        <p v-else class="mt-1 text-sm text-ink-soft">
          {{ t('auth.anonymousLead') }}
        </p>

        <div class="mt-5 flex flex-wrap gap-3">
          <NuxtLink
            v-if="isAnonymous"
            :to="localePath('/signup')"
            class="btn-accent text-sm"
          >
            {{ t('auth.upgradeCta') }}
          </NuxtLink>
          <NuxtLink
            v-if="isModerator"
            :to="localePath('/admin/reports')"
            class="btn-quiet text-sm"
          >
            {{ t('nav.admin') }}
          </NuxtLink>
          <button type="button" class="btn-quiet text-sm" :disabled="pending" @click="handleSignOut">
            {{ t('nav.signOut') }}
          </button>
        </div>
      </section>

      <section class="mt-8 rounded-lg border-2 border-accent/40 p-6">
        <h2 class="text-lg text-accent">
          {{ t('auth.dangerTitle') }}
        </h2>
        <p class="mt-2 text-sm leading-relaxed text-ink-soft">
          {{ t('auth.dangerBody') }}
        </p>

        <p v-if="errorMessage" role="alert" class="mt-3 text-sm font-semibold text-accent">
          {{ errorMessage }}
        </p>

        <div v-if="!confirming" class="mt-5">
          <button type="button" class="btn-accent text-sm" @click="confirming = true">
            {{ t('auth.deleteCta') }}
          </button>
        </div>

        <div v-else class="mt-5 rounded-lg bg-accent/5 p-4">
          <p class="text-sm font-semibold">
            {{ t('auth.deleteConfirm') }}
          </p>
          <div class="mt-3 flex flex-wrap gap-3">
            <button type="button" class="btn-accent text-sm" :disabled="pending" @click="deleteAccount">
              {{ pending ? t('common.loading') : t('auth.deleteCta') }}
            </button>
            <button type="button" class="btn-quiet text-sm" :disabled="pending" @click="confirming = false">
              {{ t('auth.deleteCancel') }}
            </button>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>
