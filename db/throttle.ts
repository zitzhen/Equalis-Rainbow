import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'

/**
 * A sliding window counter used to slow down abuse.
 *
 * One row per key (for example `post:create:<userId>`). D1 runs a single writer
 * per database, so the upsert in `server/utils/throttle.ts` is atomic and a burst
 * of parallel requests cannot slip past the limit.
 */
export const throttle = sqliteTable('throttle', {
  key: text('key').primaryKey(),
  /** Unix seconds at which the current window started. */
  windowStart: integer('window_start').notNull(),
  count: integer('count').notNull(),
})
