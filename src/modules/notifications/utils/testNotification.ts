/**
 * testNotification — development-only helper for testing the notification UX.
 *
 * Exposes window.__triggerTestNotification() in the browser console.
 * Simulates a SignalR push without needing the backend.
 *
 * ⚠️  DEVELOPMENT ONLY — stripped from production builds via NODE_ENV check.
 *
 * Usage (browser console):
 *   __triggerTestNotification()
 *   __triggerTestNotification({ notificationType: 'Incident', title: 'Fire alarm' })
 */

import { store } from '@/redux-store'
import { addNotification } from '@/redux-store/slices/notification'
import { handleIncomingNotification } from './handleIncomingNotification'
import type { NotificationItem } from '../types/notification.types'

type PartialNotification = Partial<Omit<NotificationItem, 'id' | 'createdAt'>>

function createTestNotification(overrides: PartialNotification = {}): NotificationItem {
  return {
    id: `test-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    notificationType: overrides.notificationType ?? 'Incident',
    sourceId: overrides.sourceId ?? 'test-source',
    sourceName: overrides.sourceName ?? 'Test',
    title: overrides.title ?? '🧪 Test Notification',
    titleAr: overrides.titleAr ?? '🧪 إشعار تجريبي',
    message: overrides.message ?? 'Real-time test — sound + toast should trigger now.',
    messageAr: overrides.messageAr ?? 'اختبار في الوقت الفعلي — يجب أن تسمع صوتاً وترى إشعاراً.',
    data: overrides.data ?? JSON.stringify({ ClickUrl: '/incidents' }),
    isRead: false,
    createdAt: new Date().toISOString()
  }
}

export function registerNotificationTestHelper(): void {
  if (process.env.NODE_ENV !== 'development') return
  if (typeof window === 'undefined') return

  // @ts-expect-error — intentional dev-only global
  window.__triggerTestNotification = (overrides: PartialNotification = {}) => {
    const notification = createTestNotification(overrides)

    // 1. Push into Redux (mirrors what the SignalR handler does)
    store.dispatch(addNotification(notification))

    // 2. Trigger sound + toast (router is not available here, use a no-op)
    handleIncomingNotification(notification, {
      router: {
        push: (url: string) => {
          window.location.href = url
        }
      } as any,
      locale: document.documentElement.lang?.split('-')[0] ?? 'en',
      isAr: document.documentElement.dir === 'rtl'
    })

    console.log('[NotificationTest] ✅ Dispatched test notification:', notification)

    return notification
  }

  console.log(
    '%c[NotificationTest] Helper ready. Run: __triggerTestNotification()',
    'color: #4caf50; font-weight: bold'
  )
}
