import { eq } from 'drizzle-orm'
import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { anonymous } from 'better-auth/plugins'
import { drizzle } from 'drizzle-orm/d1'
import * as schema from '../db/schema'

/**
 * Builds a Better Auth instance for a single request.
 *
 * A Worker cannot hold a database client between requests, so the instance is
 * created per request from the bindings attached to it. The `user.role` column
 * is exposed as an additional field so the moderation pages can check it.
 */
export function createAuth(env: CloudflareBindings) {
  const db = drizzle(env.DB, { schema })

  return betterAuth({
    baseURL: env.BETTER_AUTH_URL,
    secret: env.BETTER_AUTH_SECRET,
    /**
     * Origins allowed to start an auth request.
     *
     * The deployed origin is always trusted through `baseURL`. The list here
     * covers the addresses a person can reach the same deployment on while
     * developing or previewing it: the local dev server, which runs on a port of
     * its own, and `wrangler pages dev`, which serves the build over plain http.
     *
     * Both entries are needed in production too: the auth client and the session
     * have to agree on where cookies live, which fails when a tab is opened on
     * `localhost` but the auth endpoint answers from `BETTER_AUTH_URL`.
     */
    trustedOrigins: [
      'https://equalis-rainbow.zitzhen.cn',
      'http://localhost:3000',
      'http://localhost:8788',
    ],
    database: drizzleAdapter(db, {
      provider: 'sqlite',
      schema,
    }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      // There is no mail service in this version, so accounts are usable
      // immediately and the address is only used to sign back in.
      requireEmailVerification: false,
    },
    user: {
      additionalFields: {
        role: { type: 'string', required: false, defaultValue: 'member', input: false },
        locale: { type: 'string', required: false, defaultValue: 'zh-cn' },
      },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 30,
      updateAge: 60 * 60 * 24,
    },
    advanced: {
      // Workers do not expose the client address through X-Forwarded-For, and
      // storing IPs is not something this community wants, so tracking is off.
      ipAddress: {
        ipAddressHeaders: ['cf-connecting-ip'],
        disableIpTracking: true,
      },
    },
    rateLimit: {
      enabled: true,
      storage: 'database',
      modelName: 'rateLimit',
      window: 60,
      max: 30,
    },
    plugins: [
      anonymous({
        // An anonymous identity becomes a real account without losing anything
        // the person already wrote: content is moved to the new user before the
        // anonymous row is removed.
        onLinkAccount: async ({ anonymousUser, newUser }) => {
          await db
            .update(schema.post)
            .set({ authorId: newUser.user.id })
            .where(eq(schema.post.authorId, anonymousUser.user.id))

          await db
            .update(schema.comment)
            .set({ authorId: newUser.user.id })
            .where(eq(schema.comment.authorId, anonymousUser.user.id))

          await db
            .update(schema.reaction)
            .set({ userId: newUser.user.id })
            .where(eq(schema.reaction.userId, anonymousUser.user.id))

          await db
            .update(schema.report)
            .set({ reporterId: newUser.user.id })
            .where(eq(schema.report.reporterId, anonymousUser.user.id))
        },
      }),
    ],
  })
}

export type Auth = ReturnType<typeof createAuth>
