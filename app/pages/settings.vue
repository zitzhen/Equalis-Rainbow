<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()
const { user, isSignedIn, isAnonymous, isModerator, signOut } = useSession()

const pending = ref(false)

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

useHead({ title: () => `${t('nav.settings')} · ${t('common.appName')}` })
</script>

<template>
  <div class="mx-auto w-full max-w-2xl px-5 py-14">
    <h1 class="text-3xl">
      {{ t('nav.settings') }}
    </h1>

    <div v-if="!isSignedIn" class="card mt-8 p-6">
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
    </template>
  </div>
</template>
