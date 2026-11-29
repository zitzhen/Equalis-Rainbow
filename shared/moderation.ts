/** Moderation shapes shared by the admin page and its endpoints. */

export interface ReportRow {
  id: string
  targetType: string
  targetId: string
  reason: string
  detail: string | null
  status: string
  createdAt: string
  preview: string
  targetStatus: string
}
