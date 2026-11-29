import type { SessionUser } from '~~/shared/types'

/**
 * Session state shared by every component.
 *
 * The value is fetched on the server during rendering and serialised into the
 * payload, so components read it synchronously. After signing in, signing out or
 * upgrading an anonymous account, `refresh()` pulls it again from the client.
 */
export function useSession() {
  const { data } = useNuxtData<{ user: SessionUser | null }>('session')

  const user = computed<SessionUser | null>(() => data.value?.user ?? null)

  const isSignedIn = computed(() => Boolean(user.value))
  const isAnonymous = computed(() => Boolean(user.value?.isAnonymous))
  const isModerator = computed(() => user.value?.role === 'moderator')

  async function refresh() {
    const result = await $fetch<{ user: SessionUser | null }>('/api/session')
    if (data.value !== undefined) {
      data.value = result
    }
    return result
  }

  /** Starts an anonymous session, which is how most people will enter. */
  async function signInAnonymously() {
    const { authClient } = await import('~~/lib/auth-client')
    await authClient.signIn.anonymous()
    await refresh()
  }

  async function signOut() {
    const { authClient } = await import('~~/lib/auth-client')
    await authClient.signOut()
    await refresh()
  }

  return {
    data,
    user,
    isSignedIn,
    isAnonymous,
    isModerator,
    signInAnonymously,
    signOut,
    refresh,
  }
}
