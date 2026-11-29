/**
 * Liveness probe for the deployment.
 *
 * It touches every binding the application depends on, so a misconfigured
 * Pages project fails loudly here instead of on the first write attempt.
 */
export default defineEventHandler(async (event) => {
  const bindings = event.context.cloudflare?.env

  if (!bindings) {
    return {
      ok: false,
      reason: 'Cloudflare bindings are not attached to this request.',
    }
  }

  const checks: Record<string, 'ok' | 'missing' | 'error'> = {
    db: 'missing',
    kv: 'missing',
    media: 'missing',
  }

  if (bindings.DB) {
    try {
      await bindings.DB.prepare('select 1').first()
      checks.db = 'ok'
    }
    catch {
      checks.db = 'error'
    }
  }

  if (bindings.KV) {
    try {
      await bindings.KV.get('health')
      checks.kv = 'ok'
    }
    catch {
      checks.kv = 'error'
    }
  }

  if (bindings.MEDIA) {
    try {
      await bindings.MEDIA.head('health')
      checks.media = 'ok'
    }
    catch (error) {
      // A missing key is a successful round-trip to the bucket.
      checks.media = error instanceof Error && error.message.includes('404') ? 'ok' : 'error'
    }
  }

  const ok = Object.values(checks).every(status => status === 'ok')

  return { ok, checks }
})
