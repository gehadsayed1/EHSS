/**
 * Notification module — REST API service layer.
 *
 * All HTTP calls to the /Notifications endpoints.
 * Used by the Redux slice and UI components.
 */

import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import axiosInstance from '@/libs/axios'
import type { NotificationsPagedResponse } from '../types/notification.types'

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
 * Returns a raw number.
 */
export const getUnreadCount = async (): Promise<number> => {
  const response = await axiosInstance.get(ENDPOINT_PATHS.notifications.unreadCount)

  return response.data
}

/**
 * Mark a single notification as read.
 *
 * @param id - notification ID
 */
export const markAsRead = async (id: string): Promise<void> => {
  await axiosInstance.post(ENDPOINT_PATHS.notifications.read(id))
}

/**
 * Mark all notifications as read for the current user.
 */
export const markAllAsRead = async (): Promise<void> => {
  await axiosInstance.post(ENDPOINT_PATHS.notifications.readAll)
}
