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

/** 100% silent logger — suppresses ALL SignalR internal logging */
const silentLogger: signalR.ILogger = { log: () => {} }

// ─── Hub endpoint ─────────────────────────────────────────────────────────────
const APP_BASE = (process.env.NEXT_PUBLIC_DATABASE_URL ?? process.env.NEXT_PUBLIC_API_URL ?? '').replace(/\/$/, '')

export const AUDIT_LOG_HUB_URL = `${APP_BASE}/notificationHub`

export function buildAuditLogHubConnection(getToken: () => string): HubConnection {
  return new signalR.HubConnectionBuilder()
    .withUrl(AUDIT_LOG_HUB_URL, {
      accessTokenFactory: getToken,
      withCredentials: true,
      transport: signalR.HttpTransportType.LongPolling,
      timeout: 15000
    })
    .configureLogging(silentLogger)
    .build()
}
