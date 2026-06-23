/**
 * Notification Redux slice — single source of truth.
 *
 * ─── Owns ────────────────────────────────────────────────────────────────────
 *   notifications  — in-memory list, prepended on SignalR push
 *   unreadCount    — live badge count, never derived from the list
 *   totalCount     — total from last paged fetch (list page header)
 *   totalPages     — total pages from last paged fetch
 *   initialized    — whether the initial REST fetch has completed
 *
 * ─── Does NOT own ────────────────────────────────────────────────────────────
 *   SignalR connection state — owned by useNotificationsRealtime
 *   Pagination cursor        — owned by NotificationsListView local state
 *
 * ─── Isolation ───────────────────────────────────────────────────────────────
 *   This slice is ONLY for the Notifications module.
 *   AuditLog has its own slice (auditLogSlice) and must NOT touch this one.
 */

import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'

import type { NotificationItem, NotificationState } from '@/modules/notifications/types/notification.types'

// ─── Initial state ────────────────────────────────────────────────────────────

const initialState: NotificationState = {
  notifications: [],
  unreadCount: 0,
  totalCount: 0,
  totalPages: 1,
  initialized: false,
  isConnected: false
}

// ─── Slice ────────────────────────────────────────────────────────────────────

export const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    /**
     * Called after the initial REST fetch completes.
     * Replaces the in-memory list and syncs pagination metadata.
     */
    setNotifications: (
      state,
      action: PayloadAction<{
        items: NotificationItem[]
        totalCount: number
        totalPages: number
      }>
    ) => {
      state.notifications = action.payload.items
      state.totalCount = action.payload.totalCount
      state.totalPages = action.payload.totalPages
      state.initialized = true
    },

    /**
     * Called by useNotificationsRealtime when a SignalR push arrives.
     * Prepends the new notification and increments the unread badge.
     * Deduplication: silently drops if the ID already exists.
     */
    addNotification: (state, action: PayloadAction<NotificationItem>) => {
      const exists = state.notifications.some(n => n.id === action.payload.id)

      if (exists) return

      state.notifications.unshift(action.payload)
      state.totalCount += 1

      if (!action.payload.isRead) {
        state.unreadCount += 1
      }
    },

    /**
     * Called after GET /Notifications/unread-count resolves.
     * Sets the authoritative count from the server.
     */
    setUnreadCount: (state, action: PayloadAction<number>) => {
      state.unreadCount = action.payload
    },

    /**
     * Called after POST /Notifications/{id}/read succeeds.
     * Marks the notification in the list and decrements the badge.
     */
    markAsRead: (state, action: PayloadAction<string>) => {
      const notification = state.notifications.find(n => n.id === action.payload)

      if (notification && !notification.isRead) {
        notification.isRead = true
        state.unreadCount = Math.max(0, state.unreadCount - 1)
      }
    },

    /**
     * Called after POST /Notifications/read-all succeeds.
     * Marks every notification in the list as read and resets the badge.
     */
    markAllAsRead: state => {
      state.notifications.forEach(n => {
        n.isRead = true
      })
      state.unreadCount = 0
    },

    /**
     * Called by useNotificationsRealtime when SignalR connection state changes.
     */
    setConnectionStatus: (state, action: PayloadAction<boolean>) => {
      state.isConnected = action.payload
    },

    /**
     * Resets the slice to initial state.
     * Called on logout or session expiry.
     */
    clearNotifications: () => initialState
  }
})

export const { setNotifications, addNotification, setUnreadCount, markAsRead, markAllAsRead, setConnectionStatus, clearNotifications } =
  notificationSlice.actions

export default notificationSlice.reducer
