import { sql } from 'drizzle-orm'
import { index, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core'

/**
 * Database schema for Equalis-Rainbow.
 *
 * Timestamps are stored as Unix seconds (`mode: 'timestamp'`), which keeps the
 * ordering used for keyset pagination cheap and unambiguous. Better Auth owns
 * the four tables at the top; the community tables below are ours.
 */

// ---------------------------------------------------------------------------
// Better Auth
// ---------------------------------------------------------------------------

export const user = sqliteTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: integer('email_verified', { mode: 'boolean' }).notNull().default(false),
  image: text('image'),
  /**
   * True while the account is an anonymous identity. It flips to false when the
   * person adds an email address and password.
   */
  isAnonymous: integer('is_anonymous', { mode: 'boolean' }).notNull().default(false),
  /** `member` or `moderator`. Moderation pages check this column. */
  role: text('role').notNull().default('member'),
  /** The language the person picked last, used to preselect form fields. */
  locale: text('locale').notNull().default('zh-cn'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
})

export const session = sqliteTable('session', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  token: text('token').notNull().unique(),
  expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
}, table => [
  index('session_user_idx').on(table.userId),
])

export const account = sqliteTable('account', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  accountId: text('account_id').notNull(),
  providerId: text('provider_id').notNull(),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  idToken: text('id_token'),
  accessTokenExpiresAt: integer('access_token_expires_at', { mode: 'timestamp' }),
  refreshTokenExpiresAt: integer('refresh_token_expires_at', { mode: 'timestamp' }),
  scope: text('scope'),
  password: text('password'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
}, table => [
  index('account_user_idx').on(table.userId),
])

export const verification = sqliteTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
}, table => [
  index('verification_identifier_idx').on(table.identifier),
])

/**
 * Rate limiting for authentication endpoints. Better Auth writes here instead of
 * keeping counters in memory, because a Worker instance has no memory that
 * outlives a request.
 */
export const rateLimit = sqliteTable('rate_limit', {
  id: text('id').primaryKey(),
  key: text('key').notNull(),
  count: integer('count').notNull(),
  lastRequest: integer('last_request').notNull(),
})

// ---------------------------------------------------------------------------
// Community
// ---------------------------------------------------------------------------

export const post = sqliteTable('post', {
  id: text('id').primaryKey(),
  authorId: text('author_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  title: text('title'),
  body: text('body').notNull(),
  /** One of the codes in `shared/languages.ts`. */
  language: text('language').notNull(),
  /** `story`, `question` or `resource`. */
  kind: text('kind').notNull().default('story'),
  /** `published`, `hidden` or `deleted`. */
  status: text('status').notNull().default('published'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
}, table => [
  // The home feed reads published posts newest first.
  index('post_feed_idx').on(table.status, table.createdAt),
  // The language filter narrows the same feed.
  index('post_language_feed_idx').on(table.status, table.language, table.createdAt),
  index('post_author_idx').on(table.authorId),
])

export const comment = sqliteTable('comment', {
  id: text('id').primaryKey(),
  postId: text('post_id')
    .notNull()
    .references(() => post.id, { onDelete: 'cascade' }),
  authorId: text('author_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  body: text('body').notNull(),
  /** `published`, `hidden` or `deleted`. */
  status: text('status').notNull().default('published'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
}, table => [
  index('comment_post_idx').on(table.postId, table.createdAt),
])

/**
 * A "hug" from one person to one post. The unique index makes the reaction
 * idempotent, so a double tap cannot create two rows.
 */
export const reaction = sqliteTable('reaction', {
  id: text('id').primaryKey(),
  postId: text('post_id')
    .notNull()
    .references(() => post.id, { onDelete: 'cascade' }),
  userId: text('user_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  kind: text('kind').notNull().default('hug'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
}, table => [
  uniqueIndex('reaction_unique_idx').on(table.postId, table.userId, table.kind),
])

export const report = sqliteTable('report', {
  id: text('id').primaryKey(),
  /** `post` or `comment`. */
  targetType: text('target_type').notNull(),
  targetId: text('target_id').notNull(),
  reporterId: text('reporter_id')
    .notNull()
    .references(() => user.id, { onDelete: 'cascade' }),
  /** `hate`, `harassment`, `privacy`, `spam` or `other`. */
  reason: text('reason').notNull(),
  detail: text('detail'),
  /** `open`, `resolved` or `dismissed`. */
  status: text('status').notNull().default('open'),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
}, table => [
  index('report_status_idx').on(table.status, table.createdAt),
  index('report_target_idx').on(table.targetType, table.targetId),
])

/**
 * An image attached to a post. The bytes live in R2 under `objectKey`; this row
 * is what makes them reachable from a post and what gets cleaned up with it.
 */
export const attachment = sqliteTable('attachment', {
  id: text('id').primaryKey(),
  postId: text('post_id')
    .notNull()
    .references(() => post.id, { onDelete: 'cascade' }),
  objectKey: text('object_key').notNull(),
  contentType: text('content_type').notNull(),
  byteSize: integer('byte_size').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
}, table => [
  index('attachment_post_idx').on(table.postId),
])

/** Current time in Unix seconds, matching the storage format above. */
export const now = () => sql`unixepoch()`

export { throttle } from './throttle'
