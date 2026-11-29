import type { SessionUser } from '../../shared/types'
import { getSessionUser } from '../utils/current-user'

/**
 * Returns the signed-in user for the current request, or `null`.
 *
 * The browser never talks to this endpoint directly: the session plugin calls it
 * during server rendering with the incoming cookie, so the first paint already
 * knows who is signed in.
 */
export default defineEventHandler(async (event): Promise<{ user: SessionUser | null }> => {
  const user = await getSessionUser(event)
  return { user }
})
