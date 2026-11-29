/** Types shared by the server and the browser. */

export interface SessionUser {
  id: string
  name: string
  email: string
  image: string | null
  isAnonymous: boolean
  role: 'member' | 'moderator' | string
  locale: string
}
