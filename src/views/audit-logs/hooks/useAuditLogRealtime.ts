'use client'

/**
 * useAuditLogRealtime — module-scoped SignalR hook for the Audit Log module.
 *
 * ─── ISOLATION GUARANTEES ────────────────────────────────────────────────────
 *   ✅ Connection created inside this hook — NOT globally.
 *   ✅ Starts ONLY when the Audit Log module mounts AND session token is present.
 *   ✅ Stops and fully cleans up on unmount.
 *   ✅ No singleton — each mount gets its own HubConnection instance.
 *   ✅ No shared state with any other module.
 *   ✅ Only dispatches to the existing auditLog slice actions.
 *
 * ─── Structure mirrors useNotifications exactly ───────────────────────────────
 *   Effect 1 — depends on session?.accessToken:
 *     Builds a new HubConnection when the token becomes available or rotates.
 *     Stores it in local state. Stops the old connection on cleanup.
 *
 *   Effect 2 — depends on connection object:
 *     Guards with HubConnectionState.Disconnected before calling start()
 *     (prevents double-start in React StrictMode / fast-refresh).
 *     Registers all handlers. Cleans up handlers + stops on unmount.
 *
 * ─── SAFETY MECHANISMS ───────────────────────────────────────────────────────
 *   • Duplicate prevention  — seenIdsRef Set deduplicates by log.id.
 *   • Queue size cap        — enforced in the Redux reducer (MAX_QUEUE_SIZE=50).
 *   • Graceful degradation  — start() failure is caught; module works normally.
 *   • No session = no connection — Effect 1 bails early if token is absent.
 *   • StrictMode safe       — HubConnectionState.Disconnected guard in Effect 2.
 *
 * ─── UI UPDATE STRATEGY ──────────────────────────────────────────────────────
 *   Incoming logs → enqueueRealtimeLog (Redux) → "N new logs" banner appears.
 *   Banner click  → invalidateQueries(lists) + clearRealtimeQueue().
 *   Table is NEVER mutated directly — avoids pagination/filter corruption.
 */

import { useEffect, useRef, useState } from 'react'

import { useSession } from 'next-auth/react'
import * as signalR from '@microsoft/signalr'

import { useAppDispatch, useAppSelector } from '@/libs/redux/hooks'
import { enqueueRealtimeLog, clearRealtimeQueue, setRealtimeStatus } from '../state/auditLogSlice'
import { buildAuditLogHubConnection } from '../services/auditLogHub'
import { getAuditLogQueryClient } from '../lib/queryClient'
import { auditLogKeys } from '../lib/queryKeys'
import type { AuditLog, RealtimeConnectionStatus } from '../types/auditLog.types'

// ─── Constants ────────────────────────────────────────────────────────────────

/** SignalR method name — must match the server-side hub method exactly. */
const HUB_METHOD = 'ReceiveAuditLog'

/** Overflow threshold — matches MAX_QUEUE_SIZE in the Redux reducer. */
const MAX_QUEUE_SIZE = 50

/** Detect "No Connection with that ID" — server lost track of our connectionId */
function isStaleConnectionError(error: unknown): boolean {
  const msg = String(error ?? '')

  
return msg.includes('No Connection with that ID') || (msg.includes('Status code') && msg.includes('404'))
}

// ─── Types ────────────────────────────────────────────────────────────────────

export interface UseAuditLogRealtimeResult {

  /** Current connection status — also readable from Redux: s.auditLog.realtimeStatus */
  status: RealtimeConnectionStatus
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useAuditLogRealtime(): UseAuditLogRealtimeResult {
  const { data: session } = useSession()
  const dispatch = useAppDispatch()

  // Read status from Redux — written by this hook, readable by any component.
  const status = useAppSelector(s => s.auditLog.realtimeStatus)
  const newLogsCount = useAppSelector(s => s.auditLog.newLogsCount)

  // ── Connection object — rebuilt only when the access token changes ────────
  const [connection, setConnection] = useState<signalR.HubConnection | null>(null)

  // ── Stable refs — prevent stale closures inside SignalR callbacks ─────────
  // SignalR registers handlers once; refs ensure they always see current values.
  const dispatchRef = useRef(dispatch)

  dispatchRef.current = dispatch

  const newLogsCountRef = useRef(newLogsCount)

  newLogsCountRef.current = newLogsCount

  // Live token ref — used by the accessTokenFactory closure so reconnects
  // after a token rotation always send the latest token.
  const tokenRef = useRef<string>(session?.accessToken ?? '')

  tokenRef.current = session?.accessToken ?? ''

  // Per-connection dedup set — cleared when a new connection is built.
  const seenIdsRef = useRef<Set<string>>(new Set())

  // ── Effect 1: build connection when token becomes available ───────────────
  // Mirrors useNotifications: depends on session?.accessToken.
  // Rebuilds the connection object if the token rotates (silent refresh).
  useEffect(() => {
    const token = session?.accessToken
    
    // Enhanced validation: ensure session exists, is not expired, and has valid token
    if (!session || !token || session.error) {
      if (process.env.NODE_ENV === 'development' && (!session || session.error)) {
        console.warn('[AuditLogRealtime] ❌ Invalid session - skipping connection', { 
          hasSession: !!session, 
          hasToken: !!token, 
          error: session?.error 
        })
      }

      
return
    }

    // Clear dedup set — fresh connection, fresh session.
    seenIdsRef.current.clear()

    // Pass a live getter so reconnects always use the latest token from the ref.
    const newConnection = buildAuditLogHubConnection(() => tokenRef.current)

    setConnection(newConnection)

    return () => {
      // Stop when token changes or component unmounts.
      // Effect 2 cleanup also calls stop() — harmless, stop() on a stopped
      // connection is a no-op per the SignalR spec.
      newConnection.stop().catch(() => {})
    }
  }, [session?.accessToken])

  // ── Effect 2: start connection and register all handlers ─────────────────
  // Mirrors useNotifications: depends on `connection` object reference.
  // Runs after Effect 1 sets the new connection instance.
  useEffect(() => {
    if (!connection) return

    // ── Lifecycle handlers — registered before start() ──────────────────
    connection.onreconnecting(() => {
      console.warn('[AuditLogRealtime] onreconnecting')
      dispatchRef.current(setRealtimeStatus('reconnecting'))
    })

    connection.onreconnected(() => {
      seenIdsRef.current.clear()
      console.warn('[AuditLogRealtime] onreconnected, id=' + connection.connectionId)
      dispatchRef.current(setRealtimeStatus('connected'))
    })

    connection.onclose((error) => {
      console.warn('[AuditLogRealtime] onclose fired, error=', error)

      if (error && isStaleConnectionError(error)) {
        console.warn('[AuditLogRealtime] stale connection — rebuilding fresh')

        seenIdsRef.current.clear()
        const freshConnection = buildAuditLogHubConnection(() => tokenRef.current)

        setConnection(freshConnection)

        return
      }

      dispatchRef.current(setRealtimeStatus('disconnected'))
    })

    // ── Message handler ──────────────────────────────────────────────────
    const handleNewLog = (log: AuditLog) => {
      // 1. Shape guard — protect against malformed server pushes
      if (!log || typeof log.id !== 'string' || !log.timestamp) {
        if (process.env.NODE_ENV === 'development') {
          console.warn('[AuditLogRealtime] Malformed payload received:', log)
        }

        
return
      }

      // 2. Dedup — drop reconnect replays
      if (seenIdsRef.current.has(log.id)) return
      seenIdsRef.current.add(log.id)

      // 3. Overflow — force immediate cache invalidation when queue is full
      if (newLogsCountRef.current >= MAX_QUEUE_SIZE) {
        dispatchRef.current(clearRealtimeQueue())
        getAuditLogQueryClient().invalidateQueries({ queryKey: auditLogKeys.lists() })
      }

      // 4. Enqueue — triggers the "N new logs" banner in AuditLogContainer
      dispatchRef.current(enqueueRealtimeLog(log))
    }

    connection.on(HUB_METHOD, handleNewLog)

    // ── Start — guard matches useNotifications pattern ───────────────────
    // Only call start() when the connection is in Disconnected state.
    // This prevents a double-start error in React StrictMode where effects
    // run twice in development, and during fast-refresh cycles.
    if (connection.state === signalR.HubConnectionState.Disconnected) {
      dispatchRef.current(setRealtimeStatus('connecting'))

      console.warn('[AuditLogRealtime] starting connection...')
      connection
        .start()
        .then(() => {
          dispatchRef.current(setRealtimeStatus('connected'))
          console.warn('[AuditLogRealtime] connected, id=' + connection.connectionId)
        })
        .catch((err: unknown) => {
          dispatchRef.current(setRealtimeStatus('disconnected'))
          console.warn('[AuditLogRealtime] start failed:', err)
        })
        .catch((err: unknown) => {
          dispatchRef.current(setRealtimeStatus('disconnected'))

          if (process.env.NODE_ENV === 'development') {
            console.warn('[AuditLogRealtime] ❌ Connection failed — real-time updates disabled.', err)
          }

          // Graceful degradation: module works normally without real-time.
          // The banner simply never appears. No error is surfaced to the user.
        })
    }

    // ── Cleanup — runs on unmount or when connection object changes ───────
    return () => {
      connection.off(HUB_METHOD, handleNewLog)
      connection.stop().catch(() => {})
      dispatchRef.current(setRealtimeStatus('disconnected'))
    }
  }, [connection])

  return { status }
}
