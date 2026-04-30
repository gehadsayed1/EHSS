'use client'

/**
 * NotificationInitializer — single connection owner for the Notifications module.
 *
 * Mounted ONCE in the root layout (inside ReduxProvider + SessionProvider).
 * Responsibilities:
 *   1. Start the SignalR connection (via useNotificationsRealtime)
 *   2. Fetch initial notification list + unread count into Redux
 *   3. Wire the UX layer (sound + toast) for incoming real-time events
 *
 * ─── Why here and not in the dropdown? ───────────────────────────────────────
 *   The dropdown is conditionally rendered and may unmount/remount.
 *   Mounting the connection here ensures it stays alive for the full session,
 *   regardless of which page or component is currently visible.
 *
 * ─── UX layer wiring ─────────────────────────────────────────────────────────
 *   handleIncomingNotification is called ONLY for SignalR-pushed events,
 *   never for the initial REST fetch. This guarantees no sound/toast on load.
 */

import { useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useNotificationsRealtime } from '../hooks/useNotificationsRealtime'
import { handleIncomingNotification } from '../utils/handleIncomingNotification'
import { registerNotificationTestHelper } from '../utils/testNotification'
import { useAppDispatch } from '@/libs/redux/hooks'
import { setNotifications, setUnreadCount } from '@/redux-store/slices/notification'
import { getMyNotifications, getUnreadCount } from '../services/notificationService'
import type { NotificationItem } from '../types/notification.types'

const INITIAL_PAGE_SIZE = 20

export const NotificationInitializer = () => {
  const dispatch = useAppDispatch()
  const router = useRouter()
  const params = useParams()
  const locale = (params?.lang as string) ?? 'en'
  const isAr = locale === 'ar'

  // ── UX callback — stable ref, injected into the SignalR hook ─────────────
  // Called ONLY on live SignalR pushes, never on initial fetch.
  const onIncomingNotification = useCallback(
    (notification: NotificationItem) => {
      handleIncomingNotification(notification, { router, locale, isAr })
    },
    [router, locale, isAr]
  )

  // ── Dev-only test helper — exposes window.__triggerTestNotification() ────
  useEffect(() => {
    registerNotificationTestHelper()
  }, [])

  // ── Start the SignalR connection ──────────────────────────────────────────
  useNotificationsRealtime({ onIncomingNotification })

  // ── Initial data fetch ────────────────────────────────────────────────────
  // Runs once on mount. Populates Redux so the dropdown and list page
  // have data immediately. Does NOT trigger sound or toast.
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [notificationsRes, count] = await Promise.all([
          getMyNotifications(1, INITIAL_PAGE_SIZE),
          getUnreadCount()
        ])

        dispatch(
          setNotifications({
            items: notificationsRes.items,
            totalCount: notificationsRes.totalCount,
            totalPages: notificationsRes.totalPages
          })
        )

        dispatch(setUnreadCount(typeof count === 'number' ? count : 0))
      } catch (err) {
        if (process.env.NODE_ENV === 'development') {
          console.warn('[NotificationInitializer] Initial fetch failed:', err)
        }
        // Graceful degradation — UI still works, just starts empty.
      }
    }

    loadInitialData()
  }, [dispatch])

  return null
}
