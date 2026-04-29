/**
 * auditLogSlice — Redux slice for Audit Log module.
 *
 * SCOPE: UI state only.
 *   - selectedLogId: which row's detail modal is open
 *   - realtimeQueue: logs received via SignalR (placeholder — not wired yet)
 *   - newLogsCount: badge count for "N new logs" banner
 *
 * List data, pagination, and filters are owned by React Query + useAuditLogFilters.
 * Do NOT store paginated list data here.
 */

import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import type { AuditLog } from '../types/auditLog.types'

interface AuditLogUIState {
  /** ID of the log currently shown in the detail modal. null = modal closed. */
  selectedLogId: string | null
  /**
   * Real-time queue — logs received via SignalR that haven't been merged
   * into the React Query cache yet. Shown as a "N new logs" banner.
   * Placeholder: populated when SignalR is wired in a future PR.
   */
  realtimeQueue: AuditLog[]
  /** Count of unmerged real-time logs — drives the banner badge. */
  newLogsCount: number
}

const initialState: AuditLogUIState = {
  selectedLogId: null,
  realtimeQueue: [],
  newLogsCount: 0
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
     * Called by the future SignalR hook when a new log arrives.
     * Increments the banner count without touching the React Query cache.
     */
    enqueueRealtimeLog: (state, action: PayloadAction<AuditLog>) => {
      state.realtimeQueue.unshift(action.payload)
      state.newLogsCount += 1
    },
    /**
     * Called when the user clicks "Refresh" on the new-logs banner.
     * Clears the queue — React Query refetch handles the actual data update.
     */
    clearRealtimeQueue: state => {
      state.realtimeQueue = []
      state.newLogsCount = 0
    }
  }
})

export const { openLogDetail, closeLogDetail, enqueueRealtimeLog, clearRealtimeQueue } = auditLogSlice.actions
export default auditLogSlice.reducer
