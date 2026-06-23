export interface NotificationsListParams {
  page: number
  pageSize: number
  isRead?: boolean
}

export const notificationKeys = {
  all: ['notifications'] as const,
  lists: () => [...notificationKeys.all, 'list'] as const,
  list: (params: NotificationsListParams) => [...notificationKeys.lists(), params] as const,
  unreadCount: () => [...notificationKeys.all, 'unreadCount'] as const,
  totalAllCount: () => [...notificationKeys.all, 'totalAll'] as const
} as const
