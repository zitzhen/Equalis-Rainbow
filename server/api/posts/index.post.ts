import { requireUser } from '../../utils/current-user'
import { schema, useDb } from '../../utils/db'
import { invalidateFeedCache } from '../../utils/cache'
import { RATE_LIMITS, throttle } from '../../utils/throttle'
import { parseBody, postInputSchema } from '../../utils/validation'

/**
 * Publishes a story, question or resource.
 *
 * Anyone with a session can publish, including anonymous identities: that is the
 * whole point of the one-click entry. The rate limit is per account rather than
 * per address, so it slows down flooding without knowing who anyone is.
 */
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const input = parseBody(postInputSchema, await readBody(event))

  await throttle(event, `post:create:${user.id}`, RATE_LIMITS.createPost)

  const db = useDb(event)
  const id = crypto.randomUUID()
  const now = new Date()

  await db.insert(schema.post).values({
    id,
    authorId: user.id,
    title: input.title?.trim() ? input.title.trim() : null,
    body: input.body,
    language: input.language,
    kind: input.kind,
    status: 'published',
    createdAt: now,
    updatedAt: now,
  })

  await invalidateFeedCache(event)

  setResponseStatus(event, 201)
  return { id }
})
