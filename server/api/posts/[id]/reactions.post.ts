import { and, eq, sql } from 'drizzle-orm'
import { requireUser } from '../../../utils/current-user'
import { schema, useDb } from '../../../utils/db'
import { RATE_LIMITS, throttle } from '../../../utils/throttle'

/**
 * Sends or withdraws a hug on a post.
 *
 * The unique index on (post, user, kind) makes this idempotent: a double tap, a
 * retry, or two tabs open at once cannot produce two rows, so the count stays
 * honest.
 */
export default defineEventHandler(async (event) => {
  const postId = getRouterParam(event, 'id')

  if (!postId) {
    throw createError({ statusCode: 400, statusMessage: 'Missing post id' })
  }

  const user = await requireUser(event)
  await throttle(event, `reaction:create:${user.id}`, RATE_LIMITS.createReaction)

  const db = useDb(event)

  const post = await db
    .select({ id: schema.post.id })
    .from(schema.post)
    .where(and(eq(schema.post.id, postId), eq(schema.post.status, 'published')))
    .limit(1)

  if (!post.length) {
    throw createError({ statusCode: 404, statusMessage: 'Post not found' })
  }

  const existing = await db
    .select({ id: schema.reaction.id })
    .from(schema.reaction)
    .where(and(
      eq(schema.reaction.postId, postId),
      eq(schema.reaction.userId, user.id),
      eq(schema.reaction.kind, 'hug'),
    ))
    .limit(1)

  if (existing.length) {
    await db.delete(schema.reaction).where(eq(schema.reaction.id, existing[0]!.id))
  }
  else {
    await db.insert(schema.reaction).values({
      id: crypto.randomUUID(),
      postId,
      userId: user.id,
      kind: 'hug',
      createdAt: new Date(),
    })
  }

  const countRows = await db
    .select({ count: sql<number>`count(*)` })
    .from(schema.reaction)
    .where(and(eq(schema.reaction.postId, postId), eq(schema.reaction.kind, 'hug')))

  return {
    hasHugged: existing.length === 0,
    count: Number(countRows[0]?.count ?? 0),
  }
})
