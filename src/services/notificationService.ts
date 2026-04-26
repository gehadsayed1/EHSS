import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import axiosInstance from '@/libs/axios'
import type { NotificationsPagedResponse } from '@/types/notifications'

export const getMyNotifications = async (page = 1, pageSize = 10, isRead?: boolean): Promise<NotificationsPagedResponse> => {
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

export const getUnreadCount = async (): Promise<number> => {
  const response = await axiosInstance.get(ENDPOINT_PATHS.notifications.unreadCount)

  return response.data // Assuming it returns a number directly or an object { count: number }
}

export const markAsRead = async (id: string) => {
  const response = await axiosInstance.post(ENDPOINT_PATHS.notifications.read(id))

  return response.data
}

export const markAllAsRead = async () => {
  const response = await axiosInstance.post(ENDPOINT_PATHS.notifications.readAll)

  return response.data
}
