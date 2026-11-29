import type { SessionUser } from '~~/shared/types'

/**
 * Loads the session during server rendering into reactive state that every
 * component shares.
 *
 * During server rendering the incoming cookie has to be forwarded explicitly: an
 * internal request starts without the visitor's headers, so a plain `$fetch` would
 * always look like a signed-out visitor.
 *
 * The result goes into `useState('session')`, which is serialised into the payload
 * and is reactive on the client, so a component that is already on screen updates
 * as soon as someone signs in.
 */
export default defineNuxtPlugin(async () => {
  const state = useState<{ user: SessionUser | null } | null>('session', () => null)

  if (import.meta.server) {
    const requestUrl = useRequestURL()
    const headers = useRequestHeaders(['cookie'])

    state.value = await $fetch<{ user: SessionUser | null }>('/api/session', {
      baseURL: requestUrl.origin,
      headers,
    }).catch(() => null)

    return
  }

  // On the client the payload already carries the value; only a full reload after
  // signing out elsewhere needs a fresh answer, and `useSession().refresh()`
  // handles that.
})
