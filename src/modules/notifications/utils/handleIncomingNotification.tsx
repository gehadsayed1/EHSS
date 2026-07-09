/**
 * handleIncomingNotification — UX layer for real-time notification events.
 *
 * Called by useNotificationsRealtime AFTER dispatch(addNotification(...)).
 * Responsible for:
 *   1. Playing the notification sound (throttled)
 *   2. Showing a toast (with burst limiting and page-awareness)
 *
 * ─── Anti-spam rules ─────────────────────────────────────────────────────────
 *   • Max 3 individual toasts per burst window (3 seconds).
 *   • If more than 3 arrive in the window, a single "+N more" toast replaces them.
 *   • No toast shown if the user is already on the /notifications page.
 *   • Sound throttled to once per 2 seconds (enforced in playNotificationSound).
 *
 * ─── Navigation ──────────────────────────────────────────────────────────────
 *   Each toast carries a ClickUrl extracted from notification.data.
 *   Clicking the toast calls router.push(url) or falls back to /notifications.
 *   Router is injected at call-site to avoid module-level singleton issues.
 *
 * ─── Isolation ───────────────────────────────────────────────────────────────
 *   No Redux imports — this is pure UX side-effect logic.
 *   No SignalR imports — called after the message is already dispatched.
 */

import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime'

import { toast } from 'react-toastify'

import { playNotificationSound } from './playNotificationSound'
import { showEvacuationOverlay } from './evacuationOverlayState'
import { getNotificationRedirect, getViewPermissionForType, parseNotificationData } from './notificationRouter'
import type { NotificationItem, NotificationData } from '../types/notification.types'

// ─── Burst limiter state ──────────────────────────────────────────────────────

const BURST_WINDOW_MS = 3_000
const MAX_TOASTS_PER_BURST = 3
const TOAST_AUTO_CLOSE_MS = 6_000

let burstCount = 0
let suppressedCount = 0
let groupedToastId: string | number | null = null
let burstResetTimer: ReturnType<typeof setTimeout> | null = null

function resetBurstWindow(): void {
  burstCount = 0
  suppressedCount = 0
  groupedToastId = null
  burstResetTimer = null
}

function scheduleBurstReset(): void {
  if (burstResetTimer) clearTimeout(burstResetTimer)
  burstResetTimer = setTimeout(resetBurstWindow, BURST_WINDOW_MS)
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function isOnNotificationsPage(): boolean {
  if (typeof window === 'undefined') return false

  return window.location.pathname.includes('/notifications')
}

function getNotificationIcon(type: string): string {
  if (type.includes('CorrectiveAction') || type.includes('Finding')) return '✅'
  if (type.includes('Inspection')) return '🔍'
  if (type.includes('Audit')) return '📋'
  if (type.includes('SafetyPolicy') || type.includes('Policy')) return '🛡️'
  if (type.includes('Certificate') || type.includes('Training')) return '🏆'
  if (type.includes('Incident')) return '⚠️'
  if (type.includes('DocumentUploaded')) return '📄'
  if (type.includes('DocumentDeleted')) return '🗑️'
  if (type.includes('FirstAidExpired')) return '🔴'
  if (type.includes('FirstAidExpiringSoon')) return '⏰'
  if (type.includes('FirstAidLowStock')) return '⚠️'

  return '🔔'
}

// ─── Toast content components ─────────────────────────────────────────────────

function SingleToastContent({
  icon,
  title,
  message,
  viewLabel,
  onView
}: {
  icon: string
  title: string
  message: string
  viewLabel: string
  onView: () => void
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span>{icon}</span>
        <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{title}</span>
      </div>
      {message && (
        <span
          style={{
            fontSize: '0.8rem',
            opacity: 0.8,
            lineHeight: 1.4,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden'
          }}
        >
          {message}
        </span>
      )}
      <button
        onClick={e => {
          e.stopPropagation()
          onView()
        }}
        style={{
          marginTop: 4,
          alignSelf: 'flex-start',
          background: 'none',
          border: 'none',
          padding: 0,
          cursor: 'pointer',
          color: 'var(--mui-palette-primary-main)',
          fontSize: '0.8rem',
          fontWeight: 600
        }}
      >
        {viewLabel} →
      </button>
    </div>
  )
}

function GroupedToastContent({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <div onClick={onClick} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
      <span>🔔</span>
      <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{label}</span>
    </div>
  )
}

// ─── Main export ──────────────────────────────────────────────────────────────

export interface HandleIncomingNotificationOptions {
  router: AppRouterInstance
  locale: string
  isAr: boolean
  hasPermission?: (perm: string) => boolean
}

export function handleIncomingNotification(
  notification: NotificationItem,
  options: HandleIncomingNotificationOptions
): void {
  const { router, locale, isAr, hasPermission } = options

  // ── 1. Sound — per-type ────────────────────────────────────────────────────
  playNotificationSound(notification.notificationType)

  // ── 1b. Show full-screen overlay for evacuation/emergency ──────────────────
  const lowerType = (notification.notificationType ?? '').toLowerCase()
  if (lowerType.includes('evacuation') || lowerType.includes('fire') || lowerType.includes('emergency')) {
    const displayTitle = isAr ? notification.titleAr : notification.title
    const displayMessage = isAr ? notification.messageAr : notification.message
    showEvacuationOverlay(displayTitle, displayMessage)
  }

  // ── 2. Skip toast if already on notifications page ────────────────────────
  if (isOnNotificationsPage()) return

  const parsedData = parseNotificationData(notification.data)

  const viewPerm = getViewPermissionForType(notification.notificationType)
  const hasView = viewPerm && hasPermission ? hasPermission(viewPerm) : true
  const redirectUrl = getNotificationRedirect(
    notification.notificationType,
    notification.sourceId,
    parsedData.ClickUrl,
    hasView
  )

  const clickUrl = redirectUrl
    ? redirectUrl.startsWith('/')
      ? redirectUrl
      : `/${redirectUrl}`
    : `/${locale}/notifications`

  const displayTitle = isAr ? notification.titleAr : notification.title
  const displayMessage = isAr ? notification.messageAr : notification.message
  const icon = getNotificationIcon(notification.notificationType)
  const viewLabel = isAr ? 'عرض' : 'View'

  scheduleBurstReset()

  // ── 3. Individual toast (up to MAX_TOASTS_PER_BURST) ─────────────────────
  if (burstCount < MAX_TOASTS_PER_BURST) {
    burstCount += 1

    toast(
      <SingleToastContent
        icon={icon}
        title={displayTitle}
        message={displayMessage}
        viewLabel={viewLabel}
        onView={() => router.push(clickUrl)}
      />,
      {
        autoClose: TOAST_AUTO_CLOSE_MS,
        closeOnClick: false,
        onClick: () => router.push(clickUrl)
      }
    )

    return
  }

  // ── 4. Grouped "+N more" toast ────────────────────────────────────────────
  suppressedCount += 1

  const groupLabel = isAr
    ? `+${suppressedCount} إشعارات جديدة`
    : `+${suppressedCount} new notification${suppressedCount > 1 ? 's' : ''}`

  const allNotificationsUrl = `/${locale}/notifications`

  if (groupedToastId !== null) {
    toast.update(groupedToastId, {
      render: <GroupedToastContent label={groupLabel} onClick={() => router.push(allNotificationsUrl)} />,
      autoClose: TOAST_AUTO_CLOSE_MS
    })
  } else {
    groupedToastId = toast(
      <GroupedToastContent label={groupLabel} onClick={() => router.push(allNotificationsUrl)} />,
      {
        autoClose: TOAST_AUTO_CLOSE_MS,
        closeOnClick: true,
        onClick: () => router.push(allNotificationsUrl)
      }
    )
  }
}
