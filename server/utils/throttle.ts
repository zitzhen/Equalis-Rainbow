import type { H3Event } from 'h3'
import { sql } from 'drizzle-orm'
import { schema, useDb } from './db'

export interface ThrottleRule {
  /** How many actions are allowed inside the window. */
  limit: number
  /** Window length in seconds. */
  windowSeconds: number
}

/**
 * Counts one action for `key` and throws a 429 when the limit is exceeded.
 *
 * The upsert is a single statement so two concurrent requests cannot both read a
 * stale counter. Rows are keyed by action and actor, never by IP address, because
 * the community deliberately does not store addresses.
 */
export async function throttle(event: H3Event, key: string, rule: ThrottleRule): Promise<void> {
  const db = useDb(event)

  const result = await db.run(sql`
    insert into ${schema.throttle} (key, window_start, count)
    values (${key}, unixepoch(), 1)
    on conflict (key) do update set
      count = case
        when unixepoch() - window_start >= ${rule.windowSeconds} then 1
        else count + 1
      end,
      window_start = case
        when unixepoch() - window_start >= ${rule.windowSeconds} then unixepoch()
        else window_start
      end
    returning count
  `)

  const count = Number((result.results?.[0] as { count?: number } | undefined)?.count ?? 1)

  if (count > rule.limit) {
    throw createError({
      statusCode: 429,
      statusMessage: 'Too many requests',
      message: `Too many requests. Try again in ${rule.windowSeconds} seconds.`,
    })
  }
}

/** Limits that apply to writes. Kept together so they are easy to review. */
export const RATE_LIMITS = {
  createPost: { limit: 5, windowSeconds: 600 },
  createComment: { limit: 20, windowSeconds: 600 },
  createReport: { limit: 10, windowSeconds: 3600 },
  createReaction: { limit: 120, windowSeconds: 600 },
  uploadImage: { limit: 20, windowSeconds: 600 },
} as const satisfies Record<string, ThrottleRule>
