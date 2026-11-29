/// <reference types="@cloudflare/workers-types" />

// Types for the bindings declared in wrangler.jsonc. `nitro-cloudflare-dev`
// exposes them on `event.context.cloudflare.env` during development, and the
// deployed Worker receives the same object.

import 'h3'

declare module 'h3' {
  interface H3EventContext {
    cloudflare?: {
      request: Request
      env: CloudflareBindings
      context: ExecutionContext
    }
  }
}

export interface CloudflareBindings {
  /** D1 database holding users, posts, comments and reports. */
  DB: D1Database
  /** R2 bucket holding uploaded images. */
  MEDIA: R2Bucket
  /** KV namespace used for short-lived cache entries. */
  KV: KVNamespace
  /** Secret used by Better Auth to sign sessions. */
  BETTER_AUTH_SECRET: string
  /** Public origin of the deployment, used to validate auth requests. */
  BETTER_AUTH_URL: string
}

export {}
