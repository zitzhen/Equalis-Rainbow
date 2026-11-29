import { stripImageMetadata } from '../../shared/image-metadata'

const MAX_BYTES = 5 * 1024 * 1024

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])

/**
 * Uploads one image and returns the key it was stored under.
 *
 * Images are re-encoded in the browser before they get here, but the server
 * strips metadata again because a client can always be bypassed. Anything that is
 * not a JPEG, PNG or WebP is rejected: those three cover what phones produce and
 * keep the bucket free of formats the browser cannot display safely.
 */
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  await throttle(event, `upload:create:${user.id}`, RATE_LIMITS.uploadImage)

  const form = await readMultipartFormData(event)
  const file = form?.find(entry => entry.name === 'file' && entry.data?.length)

  if (!file?.data?.length) {
    throw createError({ statusCode: 400, statusMessage: 'No image was uploaded' })
  }

  if (file.data.length > MAX_BYTES) {
    throw createError({ statusCode: 400, statusMessage: 'Images must be smaller than 5 MB' })
  }

  const contentType = normalizeType(file.type)

  if (!ALLOWED_TYPES.has(contentType)) {
    throw createError({ statusCode: 400, statusMessage: 'Only JPEG, PNG and WebP images are supported' })
  }

  const cleaned = stripImageMetadata(new Uint8Array(file.data), contentType)
  const extension = contentType === 'image/jpeg' ? 'jpg' : contentType.split('/')[1]
  const key = `posts/${user.id}/${crypto.randomUUID()}.${extension}`

  await useMediaBucket(event).put(key, cleaned, {
    httpMetadata: {
      contentType,
      // Images never change once uploaded, so they can be cached for a year.
      cacheControl: 'public, max-age=31536000, immutable',
    },
  })

  return { key, contentType, byteSize: cleaned.length }
})

function normalizeType(value: string | undefined): string {
  if (!value) return 'application/octet-stream'

  // Some browsers send "image/jpg"; the bucket and the browser both accept the
  // canonical spelling.
  return value === 'image/jpg' ? 'image/jpeg' : value.toLowerCase()
}
