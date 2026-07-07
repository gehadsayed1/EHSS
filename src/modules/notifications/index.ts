export type {
  NotificationItem,
  NotificationData,
  NotificationState,
  CreateNotificationModel,
  SendNotificationModel
} from './types/notification.types'

export { getTypeStyle, parseNotificationData, TYPE_STYLES, DEFAULT_TYPE_STYLE } from './constants/notificationStyles'

export type { LinkTargetOption } from './constants/notificationLinks'
export { LINK_TARGET_OPTIONS } from './constants/notificationLinks'

export { playNotificationSound, stopEvacuationSound, warmUpAudio } from './utils/playNotificationSound'
export { showEvacuationOverlay, hideEvacuationOverlay } from './utils/evacuationOverlayState'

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

export { NotificationInitializer } from './components/NotificationInitializer'
export { default as NotificationTypeSelect } from './components/NotificationTypeSelect'
export { default as LinkTargetSelect } from './components/LinkTargetSelect'
export { default as RecipientSelector } from './components/RecipientSelector'
