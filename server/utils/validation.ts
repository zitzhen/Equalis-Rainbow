import { z } from 'zod'
import { CONTENT_LANGUAGES, type ContentLanguage } from '../../shared/languages'
import type { PostKind } from '../../shared/posts'

/**
 * Validation for everything a reader can submit.
 *
 * The limits are deliberately generous but finite: a story can be long, yet not
 * unbounded, and a title is optional because forcing one makes it harder to start
 * writing.
 */

export const POST_KINDS = ['story', 'question', 'resource'] as const

export const postInputSchema = z.object({
  title: z.string().trim().max(120, 'Title is too long').optional().or(z.literal('')),
  body: z
    .string()
    .trim()
    .min(10, 'Please write at least a few sentences')
    .max(8000, 'This post is too long'),
  language: z.enum(CONTENT_LANGUAGES),
  kind: z.enum(POST_KINDS).default('story'),
  /**
   * Keys returned by the upload endpoint. They are re-checked against the user's
   * own prefix so nobody can attach someone else's image to their post.
   */
  images: z
    .array(z.string().max(200))
    .max(4, 'A post can have at most 4 images')
    .default([]),
})

export type PostInput = z.infer<typeof postInputSchema>

export const commentInputSchema = z.object({
  body: z
    .string()
    .trim()
    .min(1, 'Write something first')
    .max(2000, 'This comment is too long'),
})

export type CommentInput = z.infer<typeof commentInputSchema>

export const REPORT_REASONS = ['hate', 'harassment', 'privacy', 'spam', 'other'] as const

export const reportInputSchema = z.object({
  targetType: z.enum(['post', 'comment']),
  targetId: z.string().min(1),
  reason: z.enum(REPORT_REASONS),
  detail: z.string().trim().max(1000).optional().or(z.literal('')),
})

export type ReportInput = z.infer<typeof reportInputSchema>

/**
 * Parses a request body and turns a validation failure into a 400 that names the
 * first problem, which is what the form displays.
 */
export function parseBody<T>(schema: z.ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value)

  if (!result.success) {
    const issue = result.error.issues[0]
    throw createError({
      statusCode: 400,
      statusMessage: issue?.message ?? 'Invalid input',
      data: { issues: result.error.issues.map(entry => ({ path: entry.path.join('.'), message: entry.message })) },
    })
  }

  return result.data
}

export function isPostKind(value: unknown): value is PostKind {
  return typeof value === 'string' && (POST_KINDS as readonly string[]).includes(value)
}

export type { ContentLanguage }
