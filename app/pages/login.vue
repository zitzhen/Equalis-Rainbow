<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()
const route = useRoute()
const { user, isSignedIn, isAnonymous, signInAnonymously, refresh } = useSession()

const email = ref('')
const password = ref('')
const pending = ref(false)
const errorMessage = ref('')

const redirectTo = computed(() => {
  const target = route.query.redirect
  return typeof target === 'string' && target.startsWith('/') ? target : localePath('/')
})

async function submit() {
  errorMessage.value = ''
  pending.value = true

  try {
    const { authClient } = await import('~~/lib/auth-client')
    const result = await authClient.signIn.email({
      email: email.value,
      password: password.value,
    })

    if (result.error) {
      errorMessage.value = mapError(result.error.status ?? 0, result.error.code)
      return
    }

    // A sign-in that reports success but leaves no session behind would send the
    // person back to a page that asks them to sign in again, which looks like the
    // site ignoring them. Check before moving on.
    const session = await refresh()
    if (!session.user) {
      errorMessage.value = t('auth.errorSignInFailed')
      return
    }

    await navigateTo(redirectTo.value)
  }
  catch {
    errorMessage.value = t('auth.errorGeneric')
  }
  finally {
    pending.value = false
  }
}

async function enterAnonymously() {
  errorMessage.value = ''
  pending.value = true

  try {
    await signInAnonymously()
    await navigateTo(redirectTo.value)
  }
  catch {
    errorMessage.value = t('auth.errorGeneric')
  }
  finally {
    pending.value = false
  }
}

/**
 * Turns a failed sign-in into something a person can act on.
 *
 * An unknown address and a wrong password get the same answer from the server, on
 * purpose: telling them apart would let anyone check whether a particular address
 * has an account here, which is dangerous for the people this community serves.
 * The message therefore covers both, and the page keeps the anonymous entry right
 * below the form, which is the option that always works.
 */
function mapError(status: number, code?: string) {
  if (status === 429) {
    return t('auth.errorRateLimited')
  }
  if (code === 'PASSWORD_TOO_SHORT') {
    return t('auth.errorPasswordTooShort')
  }
  if (code === 'INVALID_EMAIL') {
    return t('auth.errorInvalidEmail')
  }
  if (code === 'EMAIL_NOT_VERIFIED' || code === 'INVALID_EMAIL_OR_PASSWORD' || status === 401) {
    return t('auth.errorInvalidCredentials')
  }
  return t('auth.errorGeneric')
}

useHead({ title: () => `${t('auth.signInTitle')} · ${t('common.appName')}` })
</script>

<template>
  <div class="mx-auto w-full max-w-md px-5 py-14">
    <h1 class="text-3xl">
      {{ t('auth.signInTitle') }}
    </h1>
    <p class="mt-2 text-sm text-ink-soft">
      {{ t('auth.signInLead') }}
    </p>

    <div
      v-if="isSignedIn"
      class="card mt-8 p-5"
    >
      <p class="text-sm text-ink-soft">
        {{ t('auth.signedInAs') }}
      </p>
      <p class="mt-1 font-display text-lg">
        {{ isAnonymous ? t('post.anonymousAuthor') : user?.name }}
      </p>
      <NuxtLink :to="redirectTo" class="btn-ink mt-4 text-sm">
        {{ t('common.back') }}
      </NuxtLink>
    </div>

    <template v-else>
      <form class="mt-8 space-y-4" @submit.prevent="submit">
        <div>
          <label for="email" class="text-sm font-semibold">{{ t('auth.email') }}</label>
          <input
            id="email"
            v-model="email"
            type="email"
            required
            autocomplete="email"
            class="field mt-1"
            :placeholder="t('auth.emailPlaceholder')"
          >
        </div>

        <div>
          <label for="password" class="text-sm font-semibold">{{ t('auth.password') }}</label>
          <input
            id="password"
            v-model="password"
            type="password"
            required
            autocomplete="current-password"
            class="field mt-1"
            :placeholder="t('auth.passwordPlaceholder')"
          >
        </div>

        <p v-if="errorMessage" role="alert" class="text-sm font-semibold text-accent">
          {{ errorMessage }}
        </p>

        <button type="submit" class="btn-ink w-full" :disabled="pending">
          {{ pending ? t('common.loading') : t('auth.signIn') }}
        </button>
      </form>

      <div class="my-7 flex items-center gap-3 text-xs uppercase tracking-widest text-ink-faint">
        <span class="h-px flex-1 bg-ink/15" />
        {{ t('auth.or') }}
        <span class="h-px flex-1 bg-ink/15" />
      </div>

      <div class="card p-5">
        <p class="font-display text-base">
          {{ t('auth.anonymousTitle') }}
        </p>
        <p class="mt-1.5 text-sm text-ink-soft">
          {{ t('auth.anonymousLead') }}
        </p>
        <button type="button" class="btn-accent mt-4 w-full" :disabled="pending" @click="enterAnonymously">
          {{ t('auth.continueAnonymously') }}
        </button>
      </div>

      <p class="mt-6 text-sm text-ink-soft">
        {{ t('auth.noAccount') }}
        <NuxtLink :to="localePath('/signup')" class="font-semibold underline underline-offset-2">
          {{ t('auth.goSignUp') }}
        </NuxtLink>
      </p>
    </template>
  </div>
</template>
