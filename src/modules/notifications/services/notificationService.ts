/**
 * Notification module — REST API service layer.
 *
 * All HTTP calls to the /Notifications endpoints.
 * Used by the Redux slice and UI components.
 */

import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import axiosInstance from '@/libs/axios'
import { FEATURE_FLAGS } from '@/constants/featureFlags'
import type {
  NotificationsPagedResponse,
  CreateNotificationModel,
  SendNotificationModel
} from '../types/notification.types'

/**
 * Check whether the notifications module is enabled.
 * Guards every exported function — returns an empty/void fallback
 * when the feature is turned off (defense in depth).
 */
const isNotificationsEnabled = (): boolean => FEATURE_FLAGS.NOTIFICATIONS

/**
 * Fetch paginated notifications for the current user.
 *
 * @param page - 1-indexed page number
 * @param pageSize - items per page
 * @param isRead - optional filter: true = read only, false = unread only, undefined = all
 */
export const getMyNotifications = async (
  page = 1,
  pageSize = 10,
  isRead?: boolean
): Promise<NotificationsPagedResponse> => {
  if (!isNotificationsEnabled()) return { items: [], totalCount: 0, page, pageSize, totalPages: 0, hasPreviousPage: false, hasNextPage: false }

  const response = await axiosInstance.get(ENDPOINT_PATHS.notifications.my, {
    params: {
      Page: page,
      PageSize: pageSize,
      SortBy: 'CreatedAt',
      SortOrder: 'Desc',
      ...(isRead !== undefined && { isRead })
    }
  })

  return response.data
}

/**
 * Fetch the current unread count for the logged-in user.
 * Returns a raw number (API may return { count } or a bare number).
 */
export const getUnreadCount = async (): Promise<number> => {
  if (!isNotificationsEnabled()) return 0

  const response = await axiosInstance.get(ENDPOINT_PATHS.notifications.unreadCount)
  const data = response.data

  if (typeof data === 'number') return data
  if (data && typeof data === 'object' && 'count' in data) return Number(data.count)

  return 0
}

/**
 * Mark a single notification as read.
 *
 * @param id - notification ID
 */
export const markAsRead = async (id: string): Promise<void> => {
  if (!isNotificationsEnabled()) return

  await axiosInstance.post(ENDPOINT_PATHS.notifications.read(id))
}

/**
 * Mark all notifications as read for the current user.
 */
export const markAllAsRead = async (): Promise<void> => {
  if (!isNotificationsEnabled()) return

  await axiosInstance.post(ENDPOINT_PATHS.notifications.readAll)
}

/**
 * Create a notification for a specific user (admin).
 */
export const createNotification = async (body: CreateNotificationModel): Promise<void> => {
  if (!isNotificationsEnabled()) return

  await axiosInstance.post(ENDPOINT_PATHS.notify.create, body)
}

/**
 * Send a notification to a specific user.
 */
export const sendToUser = async (userId: string, body: SendNotificationModel): Promise<void> => {
  if (!isNotificationsEnabled()) return

  await axiosInstance.post(ENDPOINT_PATHS.notify.sendToUser(userId), body)
}

/**
 * Send a notification to all users with a given role.
 */
export const sendToRole = async (roleName: string, body: SendNotificationModel): Promise<void> => {
  if (!isNotificationsEnabled()) return

  await axiosInstance.post(ENDPOINT_PATHS.notify.sendToRole(roleName), body, {
    params: { includeSender: true }
  })
}

/**
 * Broadcast a notification to all users.
 */
export const sendToAll = async (body: SendNotificationModel): Promise<void> => {
  if (!isNotificationsEnabled()) return

  await axiosInstance.post(ENDPOINT_PATHS.notify.sendToAll, body)
}


