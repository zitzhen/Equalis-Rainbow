/**
 * Serves an uploaded image from R2.
 *
 * Images are streamed through the Worker rather than exposed as a public bucket
 * URL, so the bucket can stay private and an image that belongs to a hidden post
 * can stop being served.
 */
export default defineEventHandler(async (event) => {
  const key = getRouterParam(event, 'key')

  if (!key) {
    throw createError({ statusCode: 400, statusMessage: 'Missing object key' })
  }

  // Only objects under the uploads prefix are ever served; anything else is a
  // mistake or an attempt to read something that is not an image.
  if (!key.startsWith('posts/')) {
    throw createError({ statusCode: 404, statusMessage: 'Not found' })
  }

  const object = await useMediaBucket(event).get(key)

  if (!object) {
    throw createError({ statusCode: 404, statusMessage: 'Not found' })
  }

  setHeader(event, 'content-type', object.httpMetadata?.contentType ?? 'application/octet-stream')
  setHeader(event, 'cache-control', 'public, max-age=31536000, immutable')
  setHeader(event, 'x-content-type-options', 'nosniff')

  return new Response(object.body)
})
