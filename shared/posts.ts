import type { ContentLanguage } from './languages'

/** How a post is presented to readers. */
export interface PostSummary {
  id: string
  title: string | null
  /** A short excerpt of the body, so the feed stays light. */
  excerpt: string
  language: ContentLanguage
  kind: PostKind
  createdAt: string
  author: PostAuthor
  hugCount: number
  commentCount: number
  imageCount: number
}

export interface PostDetail extends PostSummary {
  body: string
  images: PostImage[]
  /** True when the reader may delete or hide this post. */
  canManage: boolean
  /** Whether the reader already sent a hug. */
  hasHugged: boolean
}

export interface PostAuthor {
  id: string
  /**
   * The display name, or `null` for anonymous authors. The label for an
   * anonymous author is translated in the browser, so a Japanese reader sees a
   * Japanese label on the same post.
   */
  name: string | null
  isAnonymous: boolean
}

export interface PostImage {
  id: string
  url: string
  width: number | null
  height: number | null
}

export type PostKind = 'story' | 'question' | 'resource'

export interface PostListResponse {
  posts: PostSummary[]
  /** Pass back as `cursor` to load the next page; `null` at the end. */
  nextCursor: string | null
}

export interface CommentView {
  id: string
  body: string
  createdAt: string
  author: PostAuthor
  canDelete: boolean
}
