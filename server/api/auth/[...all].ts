import { toWebRequest } from 'h3'
import { createAuth } from '../../../lib/auth'
import { getBindings } from '../../utils/bindings'

/**
 * Mounts the Better Auth handler, which serves sign-in, sign-up, sign-out,
 * session lookup and the anonymous endpoints under /api/auth/*.
 */
export default defineEventHandler((event) => {
  const auth = createAuth(getBindings(event))
  return auth.handler(toWebRequest(event))
})
