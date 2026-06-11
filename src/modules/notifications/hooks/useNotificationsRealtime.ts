'use client'

/**
 * useNotificationsRealtime — SignalR hook for the Notifications module.
 *
 * ─── ISOLATION GUARANTEES ────────────────────────────────────────────────────
 *   ✅ Connection created inside this hook — NOT globally.
 *   ✅ Starts ONLY when the Notifications module mounts AND session token is present.
 *   ✅ Stops and fully cleans up on unmount.
 *   ✅ No singleton — each mount gets its own HubConnection instance.
 *   ✅ No shared state with any other module (especially AuditLog).
 *   ✅ Only dispatches to the notifications Redux slice.
 *
 * ─── UX layer ────────────────────────────────────────────────────────────────
 *   After dispatch, calls onIncomingNotification (injected by NotificationInitializer)
 *   which triggers sound + toast. This keeps the hook free of router/locale deps.
 *
 * ─── SAFETY MECHANISMS ───────────────────────────────────────────────────────
 *   • Duplicate prevention  — seenIdsRef Set deduplicates by notification.id.
 *   • Graceful degradation  — start() failure is caught; module works normally.
 *   • No session = no connection — Effect 1 bails early if token is absent.
 *   • StrictMode safe       — HubConnectionState.Disconnected guard in Effect 2.
 */

import { useEffect, useRef, useState } from 'react'

import { useSession } from 'next-auth/react'
import * as signalR from '@microsoft/signalr'

import { useAppDispatch } from '@/libs/redux/hooks'
import { addNotification } from '@/redux-store/slices/notification'
import type { NotificationItem } from '../types/notification.types'

// ─── Constants ────────────────────────────────────────────────────────────────

const APP_BASE = (process.env.NEXT_PUBLIC_DATABASE_URL ?? process.env.NEXT_PUBLIC_API_URL ?? '').replace(/\/$/, '')
const NOTIFICATION_HUB_URL = `${APP_BASE}/notificationHub`
const HUB_METHOD = 'ReceiveNotification'

/** Max automatic reconnect attempts before giving up */
const MAX_RECONNECT_RETRIES = 3

/** Detect "No Connection with that ID" — server lost track of our connectionId */

function isStaleConnectionError(error: unknown): boolean {
  const msg = String(error ?? '')

  
return msg.includes('No Connection with that ID') || (msg.includes('Status code') && msg.includes('404'))
}

// ─── Hub payload normalisation ────────────────────────────────────────────────
// The SignalR hub sends a slightly different shape than the REST API.
// Confirmed from live console log 2026-04-30:
//   hub field        → NotificationItem field
//   type             → notificationType
//   timestamp        → createdAt
//   (titleAr / messageAr may be absent — default to empty string)

interface HubNotificationPayload {
  id: string
  type?: string
  notificationType?: string // REST API uses this name — accept both
  sourceId?: string
  sourceName?: string
  title?: string
  titleAr?: string
  message?: string
  messageAr?: string
  data?: string
  isRead?: boolean
  timestamp?: string // hub field name
  createdAt?: string // REST API field name — accept both
}

function buildHubConnection(getToken: () => string): signalR.HubConnection {
  return new signalR.HubConnectionBuilder()
    .withUrl(NOTIFICATION_HUB_URL, {
      accessTokenFactory: getToken,
      withCredentials: true,
      transport: signalR.HttpTransportType.LongPolling,
      timeout: 15000
    })
    .withAutomaticReconnect({
      nextRetryDelayInMilliseconds: retryContext => {
        if (retryContext.previousRetryCount === 0) return 0
        if (retryContext.previousRetryCount === 1) return 2_000
        if (retryContext.previousRetryCount >= MAX_RECONNECT_RETRIES) return null
        
return 10_000
      }
    })
    .configureLogging(
      process.env.NODE_ENV === 'development' ? signalR.LogLevel.Error : signalR.LogLevel.None
    )
    .build()
}

function normalisePayload(raw: HubNotificationPayload): NotificationItem {
  return {
    id: raw.id,
    notificationType: raw.notificationType ?? raw.type ?? '',
    sourceId: raw.sourceId ?? '',
    sourceName: raw.sourceName ?? '',
    title: raw.title ?? '',
    titleAr: raw.titleAr ?? raw.title ?? '',
    message: raw.message ?? '',
    messageAr: raw.messageAr ?? raw.message ?? '',
    data: raw.data ?? '{}',
    isRead: raw.isRead ?? false,
    createdAt: raw.createdAt ?? raw.timestamp ?? new Date().toISOString()
  }
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export interface UseNotificationsRealtimeOptions {

  /**
   * Called after every new notification is dispatched to Redux.
   * Use this to trigger sound + toast without coupling the hook to router/locale.
   * Must be stable (useCallback or module-level function).
   */
  onIncomingNotification?: (notification: NotificationItem) => void
}

export function useNotificationsRealtime(options: UseNotificationsRealtimeOptions = {}): void {
  const { onIncomingNotification } = options
  const { data: session } = useSession()
  const dispatch = useAppDispatch()

  // ── Connection object — rebuilt only when the access token changes ────────
  const [connection, setConnection] = useState<signalR.HubConnection | null>(null)

  // ── Stable refs — prevent stale closures inside SignalR callbacks ─────────
  const dispatchRef = useRef(dispatch)

  dispatchRef.current = dispatch

  const onIncomingRef = useRef(onIncomingNotification)

  onIncomingRef.current = onIncomingNotification

  // Live token ref — used by the accessTokenFactory closure so reconnects
  // after a token rotation always send the latest token.
  const tokenRef = useRef<string>(session?.accessToken ?? '')

  tokenRef.current = session?.accessToken ?? ''

  // Per-connection dedup set — cleared when a new connection is built.
  const seenIdsRef = useRef<Set<string>>(new Set())

  // ── Effect 1: build connection when token becomes available ───────────────
  useEffect(() => {
    const token = session?.accessToken
    
    // Enhanced validation: ensure session exists, is not expired, and has valid token
    if (!session || !token || session.error) {
      if (process.env.NODE_ENV === 'development' && (!session || session.error)) {
        console.warn('[NotificationsRealtime] ❌ Invalid session - skipping connection', { 
          hasSession: !!session, 
          hasToken: !!token, 
          error: session?.error 
        })
      }

      
return
    }

    seenIdsRef.current.clear()

    const newConnection = buildHubConnection(() => tokenRef.current)

    setConnection(newConnection)

    return () => {
      newConnection.stop().catch(() => {})
    }
  }, [session?.accessToken])

  // ── Effect 2: start connection and register all handlers ─────────────────
  useEffect(() => {
    if (!connection) return

    connection.onreconnecting(() => {
      if (process.env.NODE_ENV === 'development') {
        console.log('[NotificationsRealtime] 🔄 Reconnecting...')
      }
    })

    connection.onreconnected(() => {
      seenIdsRef.current.clear()

      if (process.env.NODE_ENV === 'development') {
        console.log('[NotificationsRealtime] ✅ Reconnected:', connection.connectionId)
      }
    })

    connection.onclose((error) => {
      if (error && isStaleConnectionError(error)) {
        if (process.env.NODE_ENV === 'development') {
          console.log('[NotificationsRealtime] 🔄 Stale connection detected — rebuilding fresh')
        }

        seenIdsRef.current.clear()
        const freshConnection = buildHubConnection(() => tokenRef.current)

        setConnection(freshConnection)

        return
      }

      if (process.env.NODE_ENV === 'development') {
        console.log('[NotificationsRealtime] ❌ Connection closed')
      }
    })

    const handleNewNotification = (raw: HubNotificationPayload) => {
      // 1. Shape guard — only require id
      if (!raw || typeof raw.id !== 'string') {
        if (process.env.NODE_ENV === 'development') {
          console.warn('[NotificationsRealtime] Malformed payload received:', raw)
        }

        
return
      }

      // 2. Normalise — map hub field names → NotificationItem field names
      const notification: NotificationItem = normalisePayload(raw)

      // 3. Dedup — drop reconnect replays
      if (seenIdsRef.current.has(notification.id)) return
      seenIdsRef.current.add(notification.id)

      // 4. Dispatch to Redux — triggers instant UI update
      dispatchRef.current(addNotification(notification))

      // 5. UX layer — sound + toast (injected, never on initial load)
      onIncomingRef.current?.(notification)
    }

    connection.on(HUB_METHOD, handleNewNotification)

    if (connection.state === signalR.HubConnectionState.Disconnected) {
      connection
        .start()
        .then(() => {
          if (process.env.NODE_ENV === 'development') {
            console.log('[NotificationsRealtime] ✅ Connected to hub:', connection.connectionId)
          }
        })
        .catch((err: unknown) => {
          if (process.env.NODE_ENV === 'development') {
            console.warn('[NotificationsRealtime] ❌ Connection failed — real-time updates disabled.', err)
          }
        })
    }

    return () => {
      connection.off(HUB_METHOD, handleNewNotification)
      connection.stop().catch(() => {})
    }
  }, [connection])
}
