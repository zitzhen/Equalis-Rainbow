import type { H3Event } from 'h3'

/**
 * Reads a binding from the Cloudflare environment attached to the request.
 *
 * The error message is deliberately explicit: the most common reason a binding
 * is missing is that the local Wrangler state has not been created yet, or that
 * the binding was never added to the Pages project, and both are fixed by
 * following docs/deployment.md.
 */
export function getBindings(event: H3Event): CloudflareBindings {
  const bindings = event.context.cloudflare?.env

  if (!bindings?.DB) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Cloudflare bindings are not available',
      message:
        'The D1 binding "DB" is missing. Run `npm run db:migrate:local` for local development, '
        + 'or check the bindings configured for the Cloudflare Pages project.',
    })
  }

  return bindings
}

/** The D1 database, typed for Drizzle queries. */
export function useDatabase(event: H3Event): D1Database {
  return getBindings(event).DB
}

/** The R2 bucket that stores uploaded images. */
export function useMediaBucket(event: H3Event): R2Bucket {
  const bucket = getBindings(event).MEDIA

  if (!bucket) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Media storage is not available',
      message: 'The R2 binding "MEDIA" is missing. Check the bindings of the Pages project.',
    })
  }

  return bucket
}

/** The KV namespace used for short-lived caches. */
export function useCache(event: H3Event): KVNamespace | undefined {
  // Cache is an optimisation: when the binding is absent the site keeps working
  // by reading straight from D1, so this never throws.
  return getBindings(event).KV
}
