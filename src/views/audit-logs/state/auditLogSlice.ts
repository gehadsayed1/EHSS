/**
 * auditLogSlice — Redux slice for Audit Log module.
 *
 * SCOPE: UI state only.
 *   - selectedLogId:   which row's detail modal is open
 *   - realtimeQueue:   logs received via SignalR, pending user-triggered refresh
 *   - newLogsCount:    badge count for the "N new logs" banner
 *   - realtimeStatus:  SignalR connection status for optional UI indicator
 *
 * List data, pagination, and filters are owned by React Query + useAuditLogFilters.
 * Do NOT store paginated list data here.
 */

import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'

import type { AuditLog, RealtimeConnectionStatus } from '../types/auditLog.types'

/** Maximum logs held in the queue before the oldest is evicted. */
const MAX_QUEUE_SIZE = 50

interface AuditLogUIState {

  /** ID of the log currently shown in the detail modal. null = modal closed. */
  selectedLogId: string | null

  /**
   * Real-time queue — logs received via SignalR that haven't been merged
   * into the React Query cache yet. Shown as a "N new logs" banner.
   * Capped at MAX_QUEUE_SIZE — oldest entry is evicted when full.
   */
  realtimeQueue: AuditLog[]

  /** Count of unmerged real-time logs — drives the banner badge. */
  newLogsCount: number

  /**
   * SignalR connection status — used by the container to optionally render
   * a connection indicator badge. Does not affect data fetching.
   */
  realtimeStatus: RealtimeConnectionStatus
}

const initialState: AuditLogUIState = {
  selectedLogId: null,
  realtimeQueue: [],
  newLogsCount: 0,
  realtimeStatus: 'disconnected'
}

export const auditLogSlice = createSlice({
  name: 'auditLog',
  initialState,
  reducers: {
    openLogDetail: (state, action: PayloadAction<string>) => {
      state.selectedLogId = action.payload
    },

    closeLogDetail: state => {
      state.selectedLogId = null
    },

    /**
     * Called by useAuditLogRealtime when a new log arrives via SignalR.
     *
     * Safety: enforces MAX_QUEUE_SIZE by evicting the oldest entry (tail)
     * before prepending the new one. The count is kept in sync.
     * Duplicate prevention lives in the hook (seenIdsRef) — not here —
     * so the reducer stays pure and testable.
     */
    enqueueRealtimeLog: (state, action: PayloadAction<AuditLog>) => {
      if (state.realtimeQueue.length >= MAX_QUEUE_SIZE) {
        // Evict oldest (tail) — queue is newest-first
        state.realtimeQueue.pop()

        // Don't increment count — we're replacing, not adding
      } else {
        state.newLogsCount += 1
      }

      state.realtimeQueue.unshift(action.payload)
    },

    /**
     * Called when the user clicks "Refresh" on the new-logs banner.
     * Clears the queue — React Query invalidation handles the data update.
     */
    clearRealtimeQueue: state => {
      state.realtimeQueue = []
      state.newLogsCount = 0
    },

    /**
     * Called by useAuditLogRealtime to sync connection status into Redux.
     * Allows the container (or any future component) to read status without
     * prop-drilling or a separate context.
     */
    setRealtimeStatus: (state, action: PayloadAction<RealtimeConnectionStatus>) => {
      state.realtimeStatus = action.payload
    }
  }
})

export const { openLogDetail, closeLogDetail, enqueueRealtimeLog, clearRealtimeQueue, setRealtimeStatus } =
  auditLogSlice.actions

export default auditLogSlice.reducer
