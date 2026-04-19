import type { PayloadAction } from '@reduxjs/toolkit'
import { createSlice } from '@reduxjs/toolkit'

const initialState: any = {
  notifications: [],
  unreadCount: 0,
  isConnected: false,
  loading: false,
  error: null
}

export const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    addNotification: (state: any, action: PayloadAction<any>) => {
      state.notifications.unshift(action.payload)

      if (!action.payload.isRead) {
        state.unreadCount += 1
      }
    },

    setConnectionStatus: (state: any, action: PayloadAction<any>) => {
      state.isConnected = action.payload
    },

    markAsRead: (state: any, action: PayloadAction<any>) => {
      const index = state.notifications.findIndex((n: any) => n.id === action.payload)

      if (index !== -1 && !state.notifications[index].isRead) {
        state.notifications[index].isRead = true
        state.unreadCount = Math.max(0, state.unreadCount - 1)
      }
    },

    markAllAsRead: (state: any) => {
      state.notifications.forEach((n: any) => {
        n.isRead = true
      })
      state.unreadCount = 0
    },

    removeNotification: (state: any, action: PayloadAction<any>) => {
      state.notifications = state.notifications.filter((n: any) => n.id !== action.payload)
    },

    clearAllNotifications: (state: any) => {
      state.notifications = []
      state.unreadCount = 0
    },

    setNotificationError: (state: any, action: PayloadAction<any>) => {
      state.error = action.payload
      state.loading = false
    }
  }
})

export const {
  addNotification,
  setConnectionStatus,
  markAsRead,
  markAllAsRead,
  removeNotification,
  clearAllNotifications,
  setNotificationError
} = notificationSlice.actions

export default notificationSlice.reducer
