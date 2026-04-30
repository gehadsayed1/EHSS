/**
 * Re-exports from the canonical notification module service.
 *
 * This file exists for backward compatibility only.
 * Prefer importing directly from:
 *   @/modules/notifications/services/notificationService
 */
export {
  getMyNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead
} from '@/modules/notifications/services/notificationService'
