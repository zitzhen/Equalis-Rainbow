import type { SessionUser } from '~~/shared/types'

/**
 * Session state shared by every component.
 *
 * The value is fetched on the server during rendering and serialised into the
 * payload, so components read it synchronously. After signing in, signing out or
 * upgrading an anonymous account, `refresh()` pulls it again from the client.
 *
 * The payload entry is read with `useState`, not `useNuxtData`: `useNuxtData`
 * returns the raw value the async data holds at the moment it is read, so a
 * component created before a sign-in kept seeing the signed-out user for as long
 * as it stayed mounted. `useState` is reactive, so every component that is already
 * on screen updates when the session changes.
 */
export function useSession() {
  const state = useState<{ user: SessionUser | null } | null>('session', () => null)

  const user = computed<SessionUser | null>(() => state.value?.user ?? null)

  const isSignedIn = computed(() => Boolean(user.value))
  const isAnonymous = computed(() => Boolean(user.value?.isAnonymous))
  const isModerator = computed(() => user.value?.role === 'moderator')

  async function refresh() {
    const result = await $fetch<{ user: SessionUser | null }>('/api/session', {
      // The session is owned by the server, so a stale client-side cache must
      // never answer this question.
      headers: { 'cache-control': 'no-cache' },
    })
    state.value = result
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
    data: state,
    user,
    isSignedIn,
    isAnonymous,
    isModerator,
    signInAnonymously,
    signOut,
    refresh,
  }
}
