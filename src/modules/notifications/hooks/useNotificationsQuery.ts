import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

import {
  getMyNotifications,
  getUnreadCount,
  markAsRead as apiMarkAsRead,
  markAllAsRead as apiMarkAllAsRead
} from '../services/notificationService'
import { notificationKeys } from '../lib/queryKeys'
import type { NotificationsListParams } from '../lib/queryKeys'
import type { NotificationItem } from '../types/notification.types'

export function useNotificationsList(params: NotificationsListParams) {
  return useQuery({
    queryKey: notificationKeys.list(params),
    queryFn: () => getMyNotifications(params.page, params.pageSize, params.isRead)
  })
}

export function useUnreadCount() {
  return useQuery({
    queryKey: notificationKeys.unreadCount(),
    queryFn: getUnreadCount
  })
}

export function useTotalAllCount() {
  return useQuery({
    queryKey: notificationKeys.totalAllCount(),
    queryFn: () => getMyNotifications(1, 1).then(r => r.totalCount),
    staleTime: 30000
  })
}

export function useMarkAsRead() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, clickUrl }: { id: string; clickUrl?: string }) => apiMarkAsRead(id).then(() => clickUrl),
    onMutate: async ({ id }) => {
      await queryClient.cancelQueries({ queryKey: notificationKeys.lists() })

      const lists = queryClient.getQueriesData<{ items: NotificationItem[]; totalCount: number; totalPages: number }>({
        queryKey: notificationKeys.lists()
      })

      for (const [key, data] of lists) {
        if (!data) continue

        queryClient.setQueryData(key, {
          ...data,
          items: data.items.map(n => (n.id === id ? { ...n, isRead: true } : n))
        })
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.unreadCount() })
    }
  })
}

export function useMarkAllAsRead() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: apiMarkAllAsRead,
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: notificationKeys.lists() })

      const lists = queryClient.getQueriesData<{ items: NotificationItem[]; totalCount: number; totalPages: number }>({
        queryKey: notificationKeys.lists()
      })

      for (const [key, data] of lists) {
        if (!data) continue

        queryClient.setQueryData(key, {
          ...data,
          items: data.items.map(n => ({ ...n, isRead: true }))
        })
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.lists() })
      queryClient.invalidateQueries({ queryKey: notificationKeys.unreadCount() })
    }
  })
}
