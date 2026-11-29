import { requireUser } from '../../utils/current-user'
import { schema, useDb } from '../../utils/db'
import { useMediaBucket } from '../../utils/bindings'
import { invalidateFeedCache } from '../../utils/cache'
import { RATE_LIMITS, throttle } from '../../utils/throttle'
import { parseBody, postInputSchema } from '../../utils/validation'

/**
 * Publishes a story, question or resource.
 *
 * Anyone with a session can publish, including anonymous identities: that is the
 * whole point of the one-click entry. The rate limit is per account rather than
 * per address, so it slows down flooding without knowing who anyone is.
 */
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const input = parseBody(postInputSchema, await readBody(event))

  await throttle(event, `post:create:${user.id}`, RATE_LIMITS.createPost)

  // Uploaded images are stored under the uploader's own prefix. Checking both the
  // prefix and that the object exists stops someone attaching another person's
  // image, or a key that was never uploaded.
  const bucket = useMediaBucket(event)
  const candidateKeys = input.images.filter(key => key.startsWith(`posts/${user.id}/`))

  const verified = await Promise.all(
    candidateKeys.map(async (key) => {
      const object = await bucket.head(key)
      return object ? { key, size: object.size } : null
    }),
  )

  const images = verified.filter((entry): entry is { key: string, size: number } => entry !== null)

  const db = useDb(event)
  const id = crypto.randomUUID()
  const now = new Date()

  await db.insert(schema.post).values({
    id,
    authorId: user.id,
    title: input.title?.trim() ? input.title.trim() : null,
    body: input.body,
    language: input.language,
    kind: input.kind,
    status: 'published',
    createdAt: now,
    updatedAt: now,
  })

  if (images.length) {
    await db.insert(schema.attachment).values(
      images.map(image => ({
        id: crypto.randomUUID(),
        postId: id,
        objectKey: image.key,
        contentType: contentTypeOf(image.key),
        byteSize: image.size,
        createdAt: now,
      })),
    )
  }

  await invalidateFeedCache(event)

  setResponseStatus(event, 201)
  return { id }
})

function contentTypeOf(key: string): string {
  if (key.endsWith('.png')) return 'image/png'
  if (key.endsWith('.webp')) return 'image/webp'
  return 'image/jpeg'
}
