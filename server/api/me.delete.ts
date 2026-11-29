import { eq } from 'drizzle-orm'
import { requireUser } from '../utils/current-user'
import { schema, useDb } from '../utils/db'
import { useMediaBucket } from '../utils/bindings'
import { invalidateFeedCache } from '../utils/cache'

/**
 * Deletes the signed-in account and everything it wrote.
 *
 * The right to leave is part of the right to speak safely here, so this removes
 * the person's posts, comments, hugs and reports, and the images they uploaded.
 * Images are deleted from R2 before the rows disappear, because once the rows are
 * gone there is no record of which objects belonged to them.
 */
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const db = useDb(event)

  const attachments = await db
    .select({ objectKey: schema.attachment.objectKey })
    .from(schema.attachment)
    .innerJoin(schema.post, eq(schema.attachment.postId, schema.post.id))
    .where(eq(schema.post.authorId, user.id))

  if (attachments.length) {
    const bucket = useMediaBucket(event)
    await Promise.all(attachments.map(async (row) => {
      try {
        await bucket.delete(row.objectKey)
      }
      catch {
        // A missing object must not stop the account from being deleted; the row
        // disappears either way.
      }
    }))
  }

  // Foreign keys cascade, so removing the user removes their sessions, posts,
  // comments, hugs and reports in one statement.
  await db.delete(schema.user).where(eq(schema.user.id, user.id))

  await invalidateFeedCache(event)

  return { ok: true }
})
