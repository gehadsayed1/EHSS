/**
 * Audit Log API service — client-side only.
 *
 * All functions use axiosInstance (authenticated, client-safe).
 * Do NOT use serverFetch here — this file is imported by React Query hooks
 * which run in 'use client' components.
 *
 * Endpoint base: /AuditLogs
 */

import axiosInstance from '@/libs/axios'
import type { AuditLog, AuditLogPagedResponse, AuditLogParams, AuditLogStatistics } from '../types/auditLog.types'

// ─── List (paged + filtered) ──────────────────────────────────────────────────

export async function getAuditLogs(params: AuditLogParams = {}): Promise<AuditLogPagedResponse> {
  const response = await axiosInstance.get('/AuditLogs', { params })

  
return response.data
}

// ─── Single detail ────────────────────────────────────────────────────────────

export async function getAuditLogById(id: string): Promise<AuditLog> {
  const response = await axiosInstance.get(`/AuditLogs/${id}`)

  
return response.data
}

// ─── User-specific logs ───────────────────────────────────────────────────────

export async function getAuditLogsByUser(userId: string, params: AuditLogParams = {}): Promise<AuditLogPagedResponse> {
  const response = await axiosInstance.get(`/AuditLogs/user/${userId}`, { params })

  
return response.data
}

// ─── My logs ─────────────────────────────────────────────────────────────────

export async function getMyAuditLogs(params: AuditLogParams = {}): Promise<AuditLogPagedResponse> {
  const response = await axiosInstance.get('/AuditLogs/my-logs', { params })

  
return response.data
}

// ─── Entity logs ──────────────────────────────────────────────────────────────

export async function getAuditLogsByEntity(
  entityName: string,
  params: AuditLogParams = {}
): Promise<AuditLogPagedResponse> {
  // entityName must be URL-encoded per API spec
  const response = await axiosInstance.get(`/AuditLogs/entity/${encodeURIComponent(entityName)}`, { params })

  
return response.data
}

// ─── Recent logs (dashboard widget) ──────────────────────────────────────────

export async function getRecentAuditLogs(count = 10): Promise<AuditLog[]> {
  const response = await axiosInstance.get('/AuditLogs/recent', { params: { count } })


  // API may return array directly or wrapped
  return Array.isArray(response.data) ? response.data : (response.data?.items ?? [])
}

// ─── Statistics ───────────────────────────────────────────────────────────────

export async function getAuditLogStatistics(from?: string, to?: string): Promise<AuditLogStatistics> {
  const response = await axiosInstance.get('/AuditLogs/statistics', {
    params: {
      ...(from && { from }),
      ...(to && { to })
    }
  })

  
return response.data
}

// ─── Export (CSV download) ────────────────────────────────────────────────────

export async function exportAuditLogs(params: {
  from?: string
  to?: string
  userId?: string
  entityName?: string
  isSuccess?: boolean
}): Promise<Blob> {
  const response = await axiosInstance.get('/AuditLogs/export', {
    params,
    responseType: 'blob'
  })

  
return response.data
}
