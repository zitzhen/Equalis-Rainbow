import { desc, eq } from 'drizzle-orm'
import { requireModerator } from '../../utils/current-user'
import { schema, useDb } from '../../utils/db'
import { toIsoString } from '../../utils/posts'

/**
 * The moderation queue.
 *
 * Each report carries a preview of what was reported, so a moderator can decide
 * without opening every item. Reporter identities stay out of the response: who
 * reported what is not information the moderation list needs.
 */
export default defineEventHandler(async (event) => {
  await requireModerator(event)

  const db = useDb(event)

  const rows = await db
    .select({
      id: schema.report.id,
      targetType: schema.report.targetType,
      targetId: schema.report.targetId,
      reason: schema.report.reason,
      detail: schema.report.detail,
      status: schema.report.status,
      createdAt: schema.report.createdAt,
      postTitle: schema.post.title,
      postBody: schema.post.body,
      postStatus: schema.post.status,
    })
    .from(schema.report)
    .leftJoin(schema.post, eq(schema.report.targetId, schema.post.id))
    .where(eq(schema.report.targetType, 'post'))
    .orderBy(desc(schema.report.createdAt))
    .limit(100)

  return {
    reports: rows.map(row => ({
      id: row.id,
      targetType: row.targetType,
      targetId: row.targetId,
      reason: row.reason,
      detail: row.detail,
      status: row.status,
      createdAt: toIsoString(row.createdAt),
      preview: row.postTitle ?? row.postBody?.slice(0, 120) ?? '',
      targetStatus: row.postStatus ?? 'missing',
    })),
  }
})
