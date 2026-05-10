/**
 * auditLogHub — module-scoped SignalR connection factory.
 *
 * ISOLATION CONTRACT:
 *   - This file is ONLY imported by useAuditLogRealtime.
 *   - It creates a brand-new HubConnection every time it is called.
 *   - There is NO singleton here — the hook owns the lifetime.
 *   - No global state, no shared connection, no cross-module side effects.
 *
 * ─── Hub URL ─────────────────────────────────────────────────────────────────
 *   Same endpoint as the working notification hub (confirmed):
 *     https://project.demo.uvix10.com/SSMS/notificationHub
 *
 *   Audit log events are distinguished by their method name: ReceiveAuditLog.
 *
 * ─── Transport ───────────────────────────────────────────────────────────────
 *   LongPolling only — matches the notification hub. WebSockets are not
 *   supported on this server.
 *
 * ─── Auth ────────────────────────────────────────────────────────────────────
 *   accessTokenFactory receives a live `getToken` function (not a static string)
 *   so reconnects after a token rotation always use the latest token.
 *   The hook passes () => session?.accessToken ?? '' as the getter.
 */

import * as signalR from '@microsoft/signalr'
import type { HubConnection } from '@microsoft/signalr'

// ─── Hub endpoint ─────────────────────────────────────────────────────────────
// NEXT_PUBLIC_DATABASE_URL = https://project.demo.uvix10.com/SSMS
// Strip trailing slash defensively.
const APP_BASE = (process.env.NEXT_PUBLIC_DATABASE_URL ?? '').replace(/\/$/, '')
export const AUDIT_LOG_HUB_URL = `${APP_BASE}/notificationHub`

/**
 * Build a fresh HubConnection for the Audit Log module.
 *
 * @param getToken - Live getter for the current access token.
 *   Called by SignalR before every connect AND every reconnect attempt,
 *   so the token is always fresh even after a silent rotation.
 *
 * Called once per hook mount — never cached at module scope.
 * The caller (useAuditLogRealtime) is responsible for start() and stop().
 */
export function buildAuditLogHubConnection(getToken: () => string): HubConnection {
  return new signalR.HubConnectionBuilder()
    .withUrl(AUDIT_LOG_HUB_URL, {
      // Live closure — always returns the latest token, including after rotation.
      accessTokenFactory: getToken,
      withCredentials: true,
      // LongPolling only — WebSockets not supported on this server.
      // Matches the transport used by the working notificationHub.
      transport: signalR.HttpTransportType.LongPolling,
      // Add timeout to prevent hanging negotiations
      timeout: 15000 // 15 seconds
    })
    .withAutomaticReconnect({
      nextRetryDelayInMilliseconds: retryContext => {
        // Exponential backoff: 0s → 2s → 10s → 30s (matches notification hub)
        if (retryContext.previousRetryCount === 0) return 0
        if (retryContext.previousRetryCount === 1) return 2_000
        if (retryContext.previousRetryCount === 2) return 10_000
        // Limit retry attempts to prevent infinite loops
        if (retryContext.previousRetryCount >= 5) return null // Stop retrying
        return 30_000
      }
    })
    .configureLogging(process.env.NODE_ENV === 'development' ? signalR.LogLevel.Warning : signalR.LogLevel.None)
    .build()
}
