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
 *   __triggerTestNotification({ notificationType: 'DocumentUploaded', title: 'New file', titleAr: 'ملف جديد', message: 'safety-plan.pdf', messageAr: '📄 ملف جديد في المكتبة: safety-plan.pdf', data: JSON.stringify({ ClickUrl: '/document-library', DocumentId: 'doc-1' }) })
 *   __triggerTestNotification({ notificationType: 'DocumentDeleted', title: 'File deleted', titleAr: 'تم حذف ملف', message: 'old-report.pdf', messageAr: '🗑️ تم حذف ملف: old-report.pdf', data: JSON.stringify({ ClickUrl: '/document-library' }) })
 *   __triggerTestNotification({ notificationType: 'FirstAidLowStock', title: 'Low stock', titleAr: 'نقص في المخزون', message: 'Bandages in Box #3 below minimum', messageAr: '⚠️ نقص في مادة ضمادات في صندوق #3', data: JSON.stringify({ ClickUrl: '/first-aid', BoxId: 'box-1', BoxNumber: '3' }) })
 *   __triggerTestNotification({ notificationType: 'FirstAidExpiringSoon', title: 'Expiring soon', titleAr: 'على وشك الانتهاء', message: 'Antiseptic in Box #3 expires in 12 days', messageAr: '⏰ مادة مطهر في صندوق #3 ستنتهي خلال 12 يوم', data: JSON.stringify({ ClickUrl: '/first-aid', BoxId: 'box-1', DaysLeft: 12 }) })
 *   __triggerTestNotification({ notificationType: 'FirstAidExpired', title: 'Expired item', titleAr: 'مادة منتهية الصلاحية', message: 'Painkillers in Box #5 have expired', messageAr: '🔴 مادة مسكنات في صندوق #5 منتهية الصلاحية', data: JSON.stringify({ ClickUrl: '/first-aid', BoxId: 'box-2', BoxNumber: '5' }) })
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
