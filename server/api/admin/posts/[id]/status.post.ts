import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { requireModerator } from '../../../../utils/current-user'
import { schema, useDb } from '../../../../utils/db'
import { invalidateFeedCache } from '../../../../utils/cache'
import { parseBody } from '../../../../utils/validation'

const bodySchema = z.object({
  status: z.enum(['published', 'hidden']),
})

/**
 * Hides or restores a post.
 *
 * Hiding is reversible on purpose: a report is a claim, not a verdict, and a post
 * that turns out to be fine can come back without its author having to rewrite it.
 */
export default defineEventHandler(async (event) => {
  await requireModerator(event)

  const id = getRouterParam(event, 'id')
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'Missing post id' })
  }

  const input = parseBody(bodySchema, await readBody(event))
  const db = useDb(event)

  const rows = await db.select({ id: schema.post.id }).from(schema.post).where(eq(schema.post.id, id)).limit(1)

  if (!rows.length) {
    throw createError({ statusCode: 404, statusMessage: 'Post not found' })
  }

  await db
    .update(schema.post)
    .set({ status: input.status, updatedAt: new Date() })
    .where(eq(schema.post.id, id))

  await invalidateFeedCache(event)

  return { ok: true, status: input.status }
})
