import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { requireModerator } from '../../../utils/current-user'
import { schema, useDb } from '../../../utils/db'
import { parseBody } from '../../../utils/validation'

const bodySchema = z.object({
  status: z.enum(['open', 'resolved', 'dismissed']),
})

/** Closes a report once a moderator has dealt with it. */
export default defineEventHandler(async (event) => {
  await requireModerator(event)

  const id = getRouterParam(event, 'id')
  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'Missing report id' })
  }

  const input = parseBody(bodySchema, await readBody(event))
  const db = useDb(event)

  await db
    .update(schema.report)
    .set({ status: input.status })
    .where(eq(schema.report.id, id))

  return { ok: true, status: input.status }
})
