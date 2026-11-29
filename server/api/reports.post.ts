import { eq } from 'drizzle-orm'
import { requireUser } from '../utils/current-user'
import { schema, useDb } from '../utils/db'
import { RATE_LIMITS, throttle } from '../utils/throttle'
import { parseBody, reportInputSchema } from '../utils/validation'

/**
 * Files a report about a post or a comment.
 *
 * Reports go straight to moderation and are never shown publicly, so nobody has
 * to weigh the social cost of speaking up. The same item can be reported more than
 * once; the moderation list groups reports by target.
 */
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const input = parseBody(reportInputSchema, await readBody(event))

  await throttle(event, `report:create:${user.id}`, RATE_LIMITS.createReport)

  const db = useDb(event)

  const target = input.targetType === 'post'
    ? await db.select({ id: schema.post.id }).from(schema.post).where(eq(schema.post.id, input.targetId)).limit(1)
    : await db.select({ id: schema.comment.id }).from(schema.comment).where(eq(schema.comment.id, input.targetId)).limit(1)

  if (!target.length) {
    throw createError({ statusCode: 404, statusMessage: 'The reported item does not exist' })
  }

  const id = crypto.randomUUID()

  await db.insert(schema.report).values({
    id,
    targetType: input.targetType,
    targetId: input.targetId,
    reporterId: user.id,
    reason: input.reason,
    detail: input.detail?.trim() ? input.detail.trim() : null,
    status: 'open',
    createdAt: new Date(),
  })

  setResponseStatus(event, 201)
  return { id }
})
