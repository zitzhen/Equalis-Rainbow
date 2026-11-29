<script setup lang="ts">
const { t } = useI18n()
const localePath = useLocalePath()
const route = useRoute()
const { user, isSignedIn, isAnonymous, signInAnonymously } = useSession()

const name = ref('')
const email = ref('')
const password = ref('')
const pending = ref(false)
const errorMessage = ref('')

const redirectTo = computed(() => {
  const target = route.query.redirect
  return typeof target === 'string' && target.startsWith('/') ? target : localePath('/')
})

/**
 * When someone is already signed in anonymously this is an upgrade, not a new
 * account: Better Auth moves everything they wrote to the new user.
 */
const isUpgrade = computed(() => isSignedIn.value && isAnonymous.value)

async function submit() {
  errorMessage.value = ''
  pending.value = true

  try {
    const { authClient } = await import('~~/lib/auth-client')
    const result = await authClient.signUp.email({
      name: name.value || 'Member',
      email: email.value,
      password: password.value,
    })

    if (result.error) {
      errorMessage.value = mapError(result.error.code)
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

function mapError(code?: string) {
  if (code === 'USER_ALREADY_EXISTS' || code === 'EMAIL_ALREADY_EXISTS') {
    return t('auth.errorEmailTaken')
  }
  if (code === 'PASSWORD_TOO_SHORT') {
    return t('auth.errorPasswordTooShort')
  }
  if (code === 'INVALID_EMAIL') {
    return t('auth.errorInvalidEmail')
  }
  return t('auth.errorGeneric')
}

useHead({ title: () => `${t('auth.signUpTitle')} · ${t('common.appName')}` })
</script>

<template>
  <div class="mx-auto w-full max-w-md px-5 py-14">
    <h1 class="text-3xl">
      {{ isUpgrade ? t('auth.upgradeTitle') : t('auth.signUpTitle') }}
    </h1>
    <p class="mt-2 text-sm text-ink-soft">
      {{ isUpgrade ? t('auth.upgradeLead') : t('auth.signUpLead') }}
    </p>

    <div v-if="isUpgrade" class="card mt-6 p-4">
      <p class="text-xs uppercase tracking-widest text-ink-faint">
        {{ t('auth.signedInAs') }}
      </p>
      <p class="mt-1 font-display">
        {{ user?.name ?? t('post.anonymousAuthor') }}
      </p>
    </div>

    <form class="mt-8 space-y-4" @submit.prevent="submit">
      <div>
        <label for="name" class="text-sm font-semibold">{{ t('auth.name') }}</label>
        <input
          id="name"
          v-model="name"
          type="text"
          maxlength="60"
          autocomplete="nickname"
          class="field mt-1"
          :placeholder="t('auth.namePlaceholder')"
        >
      </div>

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
          minlength="8"
          autocomplete="new-password"
          class="field mt-1"
          :placeholder="t('auth.passwordPlaceholder')"
        >
      </div>

      <p v-if="errorMessage" role="alert" class="text-sm font-semibold text-accent">
        {{ errorMessage }}
      </p>

      <button type="submit" class="btn-accent w-full" :disabled="pending">
        {{ pending ? t('common.loading') : t('auth.signUp') }}
      </button>
    </form>

    <div v-if="!isSignedIn" class="mt-8">
      <div class="flex items-center gap-3 text-xs uppercase tracking-widest text-ink-faint">
        <span class="h-px flex-1 bg-ink/15" />
        {{ t('auth.or') }}
        <span class="h-px flex-1 bg-ink/15" />
      </div>

      <div class="card mt-6 p-5">
        <p class="font-display text-base">
          {{ t('auth.anonymousTitle') }}
        </p>
        <p class="mt-1.5 text-sm text-ink-soft">
          {{ t('auth.anonymousLead') }}
        </p>
        <button type="button" class="btn-quiet mt-4 w-full" :disabled="pending" @click="enterAnonymously">
          {{ t('auth.continueAnonymously') }}
        </button>
      </div>
    </div>

    <p v-if="!isSignedIn" class="mt-6 text-sm text-ink-soft">
      {{ t('auth.haveAccount') }}
      <NuxtLink :to="localePath('/login')" class="font-semibold underline underline-offset-2">
        {{ t('auth.goSignIn') }}
      </NuxtLink>
    </p>
  </div>
</template>
