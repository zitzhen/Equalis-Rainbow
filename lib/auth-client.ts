import { createAuthClient } from 'better-auth/vue'
import { anonymousClient } from 'better-auth/client/plugins'

/**
 * The browser-side auth client.
 *
 * `baseURL` is left empty so requests go to the current origin, which keeps the
 * client working on the deployed domain as well as on localhost. The anonymous
 * plugin is registered so `signIn.anonymous()` is typed.
 */
export const authClient = createAuthClient({
  basePath: '/api/auth',
  plugins: [anonymousClient()],
})

export const {
  signIn,
  signUp,
  signOut,
  useSession,
} = authClient
