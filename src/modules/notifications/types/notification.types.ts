/**
 * Notification module — canonical type definitions.
 *
 * All types are derived from the backend API contract.
 * Do NOT import these from outside the notifications module —
 * use @/types/notifications for cross-module shared types.
 */

// ─── Payload shape pushed by SignalR ─────────────────────────────────────────

/**
 * Parsed JSON stored in NotificationItem.data.
 * All fields are optional — the backend may omit any of them.
 */
export interface NotificationData {
  AuditId?: string
  FindingId?: string
  ActionId?: string
  PolicyId?: string
  Description?: string
  ActionNumber?: string
  PolicyNumber?: string
  PdfUrl?: string
  ClickUrl?: string

  // Document Library
  DocumentId?: string

  // First Aid
  BoxId?: string
  BoxNumber?: string
  ItemId?: string
  DaysLeft?: number
}

// ─── Core entity ──────────────────────────────────────────────────────────────

export interface NotificationItem {
  id: string
  notificationType: string
  sourceId: string
  sourceName: string
  title: string
  titleAr: string
  message: string
  messageAr: string
  /** JSON-encoded NotificationData */
  data: string
  isRead: boolean
  createdAt: string
}

// ─── Paged response ───────────────────────────────────────────────────────────

export interface NotificationsPagedResponse {
  items: NotificationItem[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

// ─── Redux slice state ────────────────────────────────────────────────────────

export interface NotificationState {
  /** In-memory list — populated on initial fetch and prepended on SignalR push */
  notifications: NotificationItem[]
  /** Live unread badge count — single source of truth */
  unreadCount: number
  /** Total count from the last paged fetch — used by the list page header */
  totalCount: number
  /** Total pages from the last paged fetch */
  totalPages: number
  /** Whether the initial data load has completed */
  initialized: boolean
  /** SignalR connection status — updated by useNotificationsRealtime */
  isConnected: boolean
}

// ─── Admin send / Template types ────────────────────────────────────────────

export interface CreateNotificationModel {
  notificationType?: string | null
  sourceId?: string | null
  sourceName?: string | null
  title?: string | null
  titleAr?: string | null
  message?: string | null
  messageAr?: string | null
  data?: string | null
  userId?: string | null
}

export interface SendNotificationModel {
  notificationType?: string | null
  sourceId?: string | null
  sourceName?: string | null
  title?: string | null
  titleAr?: string | null
  message?: string | null
  messageAr?: string | null
  data?: string | null
}


