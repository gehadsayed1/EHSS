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
 * ─── Why here and not in the dropdown? ───
 *   The dropdown is conditionally rendered and may unmount/remount.
 *   Mounting the connection here ensures it stays alive for the full session,
 *   regardless of which page or component is currently visible.
 *
 * ─── UX layer wiring ───
 *   handleIncomingNotification is called ONLY for SignalR-pushed events,
 *   never for the initial REST fetch. This guarantees no sound/toast on load.
 */

import { useEffect, useCallback } from 'react'

import { useParams, useRouter } from 'next/navigation'

import { useAppDispatch } from '@/libs/redux/hooks'
import { setNotifications, setUnreadCount } from '@/redux-store/slices/notification'
import { FEATURE_FLAGS } from '@/constants/featureFlags'
import { useAppPermission } from '@/hooks/usePermissions'

import { useNotificationsRealtime } from '../hooks/useNotificationsRealtime'
import { warmUpAudio } from '../utils/playNotificationSound'
import { handleIncomingNotification } from '../utils/handleIncomingNotification'
import { registerNotificationTestHelper } from '../utils/testNotification'
import { getMyNotifications, getUnreadCount } from '../services/notificationService'
import type { NotificationItem } from '../types/notification.types'

const INITIAL_PAGE_SIZE = 20

export const NotificationInitializer = () => {
  const dispatch = useAppDispatch()
  const router = useRouter()
  const params = useParams()
  const locale = (params?.lang as string) ?? 'en'
  const isAr = locale === 'ar'
  const hasAccess = FEATURE_FLAGS.NOTIFICATIONS
  const { hasPermission } = useAppPermission()

  // ── UX callback — stable ref, injected into the SignalR hook ─────────────
  // Called ONLY on live SignalR pushes, never on initial fetch.
  const onIncomingNotification = useCallback(
    (notification: NotificationItem) => {
      handleIncomingNotification(notification, { router, locale, isAr, hasPermission })
    },
    [router, locale, isAr, hasPermission]
  )

  // ── Warm up AudioContext on mount (bypass browser autoplay policy) ───────
  useEffect(() => {
    warmUpAudio()
  }, [])

  // ── Dev-only test helper — exposes window.__triggerTestNotification() ────
  useEffect(() => {
    registerNotificationTestHelper()
  }, [])

  // ── Start the SignalR connection ──────────────────────────────────────────
  useNotificationsRealtime({ onIncomingNotification, enabled: hasAccess })

  // ── Initial data fetch ────────────────────────────────────────────────────
  // Runs once on mount (only when hasAccess). Populates Redux so the dropdown
  // and list page have data immediately. Does NOT trigger sound or toast.
  useEffect(() => {
    if (!hasAccess) return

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
  }, [dispatch, hasAccess])

  return null
}
