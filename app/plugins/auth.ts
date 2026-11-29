/**
 * Loads the session during server rendering and hands it to the client through
 * the payload, so `useSession()` never has to make a request during setup.
 *
 * During server rendering the incoming cookie has to be forwarded explicitly:
 * an internal request starts without the visitor's headers, so a plain `$fetch`
 * would always look like a signed-out visitor.
 */
export default defineNuxtPlugin(async () => {
  const requestUrl = useRequestURL()
  const headers = useRequestHeaders(['cookie'])

  await useAsyncData('session', () =>
    $fetch('/api/session', {
      baseURL: requestUrl.origin,
      headers,
    }), {
    // The session changes when someone signs in or out, so it is never reused
    // from a previous navigation.
    getCachedData: () => undefined,
  })
})
