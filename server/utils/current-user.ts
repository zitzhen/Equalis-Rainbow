import type { H3Event } from 'h3'
import type { SessionUser } from '../../shared/types'
import { createAuth } from '../../lib/auth'
import { getBindings } from './bindings'

export type { SessionUser }

/**
 * Resolves the signed-in user for a request, or `null` when nobody is signed in.
 *
 * The auth instance is created from the request's own bindings, which is what
 * makes this work inside a Worker.
 */
export async function getSessionUser(event: H3Event): Promise<SessionUser | null> {
  const auth = createAuth(getBindings(event))
  const session = await auth.api.getSession({ headers: toHeaders(event) })

  if (!session?.user) {
    return null
  }

  const user = session.user as unknown as Record<string, unknown>

  return {
    id: String(user.id),
    name: String(user.name),
    email: String(user.email),
    image: (user.image as string | null) ?? null,
    isAnonymous: Boolean(user.isAnonymous),
    role: String(user.role ?? 'member'),
    locale: String(user.locale ?? 'zh-cn'),
  }
}

/** Same as `getSessionUser`, but throws a 401 when nobody is signed in. */
export async function requireUser(event: H3Event): Promise<SessionUser> {
  const user = await getSessionUser(event)

  if (!user) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Sign in to continue',
    })
  }

  return user
}

/** Throws a 403 unless the signed-in user is a moderator. */
export async function requireModerator(event: H3Event): Promise<SessionUser> {
  const user = await requireUser(event)

  if (user.role !== 'moderator') {
    throw createError({
      statusCode: 403,
      statusMessage: 'This action is for moderators only',
    })
  }

  return user
}

function toHeaders(event: H3Event): Headers {
  const headers = new Headers()
  for (const [name, value] of Object.entries(getRequestHeaders(event))) {
    if (typeof value === 'string') {
      headers.set(name, value)
    }
  }
  return headers
}
