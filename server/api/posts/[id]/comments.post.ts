import { and, eq } from 'drizzle-orm'
import { requireUser } from '../../../utils/current-user'
import { schema, useDb } from '../../../utils/db'
import { RATE_LIMITS, throttle } from '../../../utils/throttle'
import { commentInputSchema, parseBody } from '../../../utils/validation'

/**
 * Adds a comment to a post.
 *
 * Commenting is how people show someone they are not alone, so it stays as light
 * as publishing: a session is enough, and anonymous identities can reply.
 */
export default defineEventHandler(async (event) => {
  const postId = getRouterParam(event, 'id')

  if (!postId) {
    throw createError({ statusCode: 400, statusMessage: 'Missing post id' })
  }

  const user = await requireUser(event)
  const input = parseBody(commentInputSchema, await readBody(event))

  await throttle(event, `comment:create:${user.id}`, RATE_LIMITS.createComment)

  const db = useDb(event)

  const post = await db
    .select({ id: schema.post.id })
    .from(schema.post)
    .where(and(eq(schema.post.id, postId), eq(schema.post.status, 'published')))
    .limit(1)

  if (!post.length) {
    throw createError({ statusCode: 404, statusMessage: 'Post not found' })
  }

  const id = crypto.randomUUID()

  await db.insert(schema.comment).values({
    id,
    postId,
    authorId: user.id,
    body: input.body,
    status: 'published',
    createdAt: new Date(),
  })

  setResponseStatus(event, 201)
  return { id }
})
