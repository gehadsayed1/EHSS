# Notification Module — Real-Time Inspection Report

**Date:** 2026-04-29  
**Inspected by:** Kiro — Senior Frontend Architect + Real-Time Systems Engineer  
**Scope:** Notification module SignalR connection, event flow, Redux state, and UI behavior

---

## 1. System Status Summary

The notification module is **partially working** but has a **critical architectural defect**: `useNotifications` is being called in two separate components simultaneously, creating **two independent SignalR connections** to the same hub. The connection handshake succeeds, but the event delivery path has reliability and correctness problems.

---

## 2. SignalR Connection Behavior

**Two connections are being created on every page load.**

`useNotifications` is called in:

- `NotificationInitializer` — mounted in `Providers.tsx` (currently commented out with `{/* <NotificationInitializer /> */}`)
- `NotificationsDropdown` — mounted in the layout header, always present

So `NotificationInitializer` is currently disabled. That means **only one connection exists right now** — the one from `NotificationsDropdown`. However, the import of `useNotifications` still exists in `Providers.tsx` (unused), and the commented-out initializer is a landmine waiting to be re-enabled.

**Fast Refresh behavior:**
The console logs show the connection dropping and reconnecting during Fast Refresh rebuilds. This is expected in dev — each rebuild tears down the React tree, which triggers the `useEffect` cleanup (`connection.stop()`), then re-mounts and reconnects. This does **not** affect production.

**Connection ID changes:**
Different connection IDs observed across rebuilds (`mWVsG16C...` → `Ky-H6zFV...`), confirming the connection is being torn down and rebuilt on each Fast Refresh cycle. Normal in dev.

---

## 3. Event Flow Diagnosis

**The handshake works. Event delivery has a structural problem.**

The flow when a notification arrives:

```
Backend → SignalR Hub (notificationHub) → ReceiveNotification
  → useNotifications handler in NotificationsDropdown
    → dispatch(addNotification(data))          ← Redux slice updated
    → onNotificationReceived(data) callback    ← local dropdown state updated
```

### What works

| Check                                              | Status |
| -------------------------------------------------- | ------ |
| Hub name: `notificationHub`                        | ✅     |
| Event name: `ReceiveNotification`                  | ✅     |
| Transport: LongPolling                             | ✅     |
| Auth: `accessTokenFactory` with live token closure | ✅     |
| Redux `addNotification` dispatched on arrival      | ✅     |
| Dropdown local state updated via callback          | ✅     |

### What is broken or risky

**Problem 1 — Stale `onNotificationReceived` closure (HIGH)**

In `useNotifications`, the second `useEffect` has this dependency array:

```ts
}, [connection, dispatch, onNotificationReceived])
```

`onNotificationReceived` is passed from `NotificationsDropdown` as:

```ts
useNotifications(
  useCallback((newNotification: NotificationItem) => { ... }, [])
)
```

The `useCallback` has an empty dependency array `[]`, so the callback is stable — currently fine. But if the callback were ever recreated (e.g., a dependency added), Effect 2 would re-run: it would call `connection.off` + re-register the handler, but would **not** call `connection.stop()` and restart — it would re-register on the existing live connection. This is fragile.

**Problem 2 — Dual source of truth for unread count (HIGH)**

The Redux slice (`notificationSlice`) correctly increments `unreadCount` on `addNotification`. But `NotificationsDropdown` maintains its **own local `unreadCount` state** and updates it directly in the `onNotificationReceived` callback — it does **not** read from Redux. This means:

- The dropdown badge updates correctly via local state ✅
- Any other component reading `state.notifications.unreadCount` from Redux is also updated ✅
- But the two counts can **diverge** if `markAsRead` or `markAllAsRead` is called — the Redux slice is updated but the dropdown's local state is managed separately

**Problem 3 — No sound trigger**

There is no audio playback anywhere in the notification flow. If sound on notification was a requirement, it is not implemented.

**Problem 4 — `NotificationsListView` has no real-time awareness**

The full notifications page (`/notifications`) fetches data once on mount and has no SignalR listener, no polling, and no refresh trigger. New notifications arriving while the user is on that page will not appear until they manually reload.

---

## 4. Architecture Issues

| Issue                                                            | Severity                | Detail                                                                                                                                                                                                                          |
| ---------------------------------------------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dual source of truth for `unreadCount`                           | 🟡 Medium               | Redux slice + local dropdown state both track it independently                                                                                                                                                                  |
| `NotificationInitializer` commented out but still imported       | 🟡 Low                  | Dead import in `Providers.tsx`; if uncommented, creates a second connection                                                                                                                                                     |
| Old `useNotifications` implementation left as commented-out code | 🟡 Low                  | The old version used `WebSockets \| SSE \| LongPolling` and appended the token as a query param — both wrong. Dead code but confusing                                                                                           |
| `NotificationsListView` not real-time aware                      | 🟡 Medium               | Full notifications page is static after mount                                                                                                                                                                                   |
| No sound on notification                                         | 🟡 Medium (if required) | No audio trigger anywhere in the flow                                                                                                                                                                                           |
| `any` types throughout `notificationSlice`                       | 🟢 Low                  | Type safety gap, not a runtime issue                                                                                                                                                                                            |
| `useAuditLogRealtime` connects to `notificationHub`              | 📝 Note                 | Both modules share the same hub URL — intentional per comments, but means audit log events and notification events share one hub. Backend must route them correctly by method name (`ReceiveNotification` vs `ReceiveAuditLog`) |

---

## 5. Severity Level

### 🟡 Yellow — Partially Working

The real-time connection is live and `ReceiveNotification` events are being received and dispatched. The dropdown updates correctly. But there are reliability and correctness gaps: dual state management, no real-time on the full notifications page, and a latent double-connection risk.

---

## 6. Exact Root Cause

The system is not broken — it is **architecturally inconsistent**. The core issue is that `useNotifications` was designed as a singleton initializer (via `NotificationInitializer`) but is also called directly inside `NotificationsDropdown` as a data hook. These two roles conflict.

Right now the initializer is commented out, so only one connection exists, but the design intent is unclear and the code is in a transitional state.

The `NotificationsListView` page being completely static is a separate gap — it relies entirely on REST polling (none configured) and has no awareness of the live SignalR connection.

---

## 7. Recommended Fix Strategy

### Step 1 — Establish a single connection owner

Pick one pattern and commit to it:

- **Option A (recommended):** Keep `useNotifications` as a singleton in `NotificationInitializer`, mount it once at the app root, and have `NotificationsDropdown` read exclusively from Redux state. Remove the `useNotifications` call from the dropdown.
- **Option B:** Remove `NotificationInitializer` entirely and keep the hook only in the dropdown, but then the Redux slice is only populated when the dropdown is rendered.

Option A is cleaner — it decouples the connection lifecycle from any specific UI component.

### Step 2 — Unify unread count state

Remove the local `unreadCount` state from `NotificationsDropdown`. Read it from `state.notifications.unreadCount` via `useSelector`. This eliminates the dual source of truth.

### Step 3 — Add real-time refresh to `NotificationsListView`

Either subscribe to the Redux `notifications` array (if Option A is chosen), or add a lightweight polling interval (`refetchInterval`) to the page's data fetch.

### Step 4 — Clean up dead code

- Delete the commented-out old `useNotifications` implementation from the file
- Remove the unused `useNotifications` import from `Providers.tsx`
- Add proper TypeScript types to `notificationSlice` (replace `any`)

---

## 8. Files Inspected

| File                                                     | Role                                                   |
| -------------------------------------------------------- | ------------------------------------------------------ |
| `src/hooks/useNotifications.ts`                          | SignalR connection hook (notification module)          |
| `src/components/NotificationInitializer.tsx`             | Singleton mount point (currently disabled)             |
| `src/components/Providers.tsx`                           | App provider tree — where initializer is commented out |
| `src/components/layout/shared/NotificationsDropdown.tsx` | Dropdown UI — currently the sole connection owner      |
| `src/views/notifications/NotificationsListView.tsx`      | Full notifications page — no real-time awareness       |
| `src/redux-store/slices/notification.ts`                 | Redux slice for notification state                     |
| `src/services/notificationService.ts`                    | REST API calls for notifications                       |
| `src/types/notifications.ts`                             | Notification type definitions                          |
| `src/configs/endpointPaths.ts`                           | API endpoint constants                                 |
| `src/redux-store/index.ts`                               | Redux store configuration                              |
| `src/views/audit-logs/hooks/useAuditLogRealtime.ts`      | Audit log SignalR hook (separate module, same hub)     |
| `src/views/audit-logs/services/auditLogHub.ts`           | Audit log hub connection factory                       |
| `src/views/audit-logs/state/auditLogSlice.ts`            | Audit log Redux slice                                  |
