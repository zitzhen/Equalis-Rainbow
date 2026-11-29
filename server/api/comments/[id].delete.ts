import { eq } from 'drizzle-orm'
import { requireUser } from '../../utils/current-user'
import { schema, useDb } from '../../utils/db'

/**
 * Deletes one of your own comments, or any comment as a moderator.
 *
 * The row is marked as deleted instead of being removed, so a reply that quotes
 * it does not turn into a dangling reference and so moderation keeps its trail.
 */
export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')

  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'Missing comment id' })
  }

  const user = await requireUser(event)
  const db = useDb(event)

  const rows = await db
    .select({ authorId: schema.comment.authorId })
    .from(schema.comment)
    .where(eq(schema.comment.id, id))
    .limit(1)

  const comment = rows[0]

  if (!comment) {
    throw createError({ statusCode: 404, statusMessage: 'Comment not found' })
  }

  if (comment.authorId !== user.id && user.role !== 'moderator') {
    throw createError({ statusCode: 403, statusMessage: 'You can only delete your own comments' })
  }

  await db
    .update(schema.comment)
    .set({ status: 'deleted' })
    .where(eq(schema.comment.id, id))

  return { ok: true }
})
