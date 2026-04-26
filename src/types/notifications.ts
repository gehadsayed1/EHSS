export interface NotificationData {
  FindingId?: string
  ActionId?: string
  PolicyId?: string
  Description?: string
  ActionNumber?: string
  PolicyNumber?: string
  PdfUrl?: string
  ClickUrl?: string
}

export interface NotificationItem {
  id: string
  notificationType: string
  sourceId: string
  sourceName: string
  title: string
  titleAr: string
  message: string
  messageAr: string
  data: string // JSON string
  isRead: boolean
  createdAt: string
}

export interface NotificationsPagedResponse {
  items: NotificationItem[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}
