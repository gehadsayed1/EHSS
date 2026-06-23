export type {
  NotificationItem,
  NotificationData,
  NotificationState,
  CreateNotificationModel,
  SendNotificationModel
} from './types/notification.types'

export { getTypeStyle, parseNotificationData, TYPE_STYLES, DEFAULT_TYPE_STYLE } from './constants/notificationStyles'

export { playNotificationSound } from './utils/playNotificationSound'

export { useNotificationsRealtime } from './hooks/useNotificationsRealtime'

export {
  useNotificationsList,
  useUnreadCount,
  useMarkAsRead,
  useMarkAllAsRead
} from './hooks/useNotificationsQuery'

export {
  getMyNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  createNotification,
  sendToUser,
  sendToRole,
  sendToAll,

} from './services/notificationService'

export { default as NotificationInitializer } from './components/NotificationInitializer'
