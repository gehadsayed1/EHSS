'use server'

/**
 * Reports Module — Server Actions
 *
 * Single mutation entry point for all Reports domain writes.
 * Client Components call these instead of direct axios calls.
 * After every mutation, updateTag() busts the server-side cache.
 *
 * Rules:
 *   - NEVER throw to the client — always return { success, error }
 *   - ALWAYS call updateTag() after every successful mutation
 *   - Use serverFetch for all HTTP calls — never axios
 */

import { updateTag } from 'next/cache'

import { serverFetch } from '@/server/fetchWithAuth'
import { CACHE_TAGS } from '@/server/cacheTags'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import { requirePermission } from '@/features/permissions/utils/requirePermission'
import type {
  ReportTemplate,
  CreateReportTemplateDto,
  UpdateReportTemplateDto,
  ReportSchedule,
  CreateScheduleDto,
  UpdateScheduleDto,
  KPI,
  CreateKPIDto,
  UpdateKPIDto
} from '@/types/reports'

const R = ENDPOINT_PATHS.reports

// ─── Shared result shape ──────────────────────────────────────────────────────

export interface ActionResult<T = void> {
  success: boolean
  data?: T
  error?: string
}

// ─── Report Actions ───────────────────────────────────────────────────────────

export async function deleteReportAction(id: string): Promise<ActionResult> {
  try {
    await requirePermission('Reports.Manage')
    await serverFetch(R.byId(id), { method: 'DELETE' })
    updateTag(CACHE_TAGS.reports)
    updateTag(CACHE_TAGS.reportStatistics)
    
return { success: true }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to delete report'

    console.error('[deleteReportAction]', message)
    
return { success: false, error: message }
  }
}

// ─── Template Actions ─────────────────────────────────────────────────────────

export async function createTemplateAction(payload: CreateReportTemplateDto): Promise<ActionResult<ReportTemplate>> {
  try {
    await requirePermission('Reports.Manage')

    const data = await serverFetch<ReportTemplate>(R.templates.list, {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.reportTemplates)
    updateTag(CACHE_TAGS.reportStatistics)
    
return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create template'

    console.error('[createTemplateAction]', message)
    
return { success: false, error: message }
  }
}

export async function updateTemplateAction(
  id: string,
  payload: UpdateReportTemplateDto
): Promise<ActionResult<ReportTemplate>> {
  try {
    await requirePermission('Reports.Manage')

    const data = await serverFetch<ReportTemplate>(R.templates.byId(id), {
      method: 'PUT',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.reportTemplates)
    updateTag(CACHE_TAGS.reportTemplateById(id))
    
return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update template'

    console.error('[updateTemplateAction]', message)
    
return { success: false, error: message }
  }
}

export async function deleteTemplateAction(id: string): Promise<ActionResult> {
  try {
    await requirePermission('Reports.Manage')
    await serverFetch(R.templates.byId(id), { method: 'DELETE' })
    updateTag(CACHE_TAGS.reportTemplates)
    updateTag(CACHE_TAGS.reportTemplateById(id))
    
return { success: true }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to delete template'

    console.error('[deleteTemplateAction]', message)
    
return { success: false, error: message }
  }
}

export async function toggleTemplateAction(id: string, isActive: boolean): Promise<ActionResult> {
  try {
    await requirePermission('Reports.Manage')
    await serverFetch(R.templates.toggle(id, isActive), { method: 'PATCH' })
    updateTag(CACHE_TAGS.reportTemplates)
    updateTag(CACHE_TAGS.reportTemplateById(id))
    
return { success: true }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to toggle template'

    console.error('[toggleTemplateAction]', message)
    
return { success: false, error: message }
  }
}

// ─── Schedule Actions ─────────────────────────────────────────────────────────

export async function createScheduleAction(payload: CreateScheduleDto): Promise<ActionResult<ReportSchedule>> {
  try {
    await requirePermission('Reports.Schedule')

    const data = await serverFetch<ReportSchedule>(R.schedules.list, {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.reportSchedules)
    updateTag(CACHE_TAGS.reportStatistics)
    
return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create schedule'

    console.error('[createScheduleAction]', message)
    
return { success: false, error: message }
  }
}

export async function updateScheduleAction(
  id: string,
  payload: UpdateScheduleDto
): Promise<ActionResult<ReportSchedule>> {
  try {
    await requirePermission('Reports.Schedule')

    const data = await serverFetch<ReportSchedule>(R.schedules.byId(id), {
      method: 'PUT',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.reportSchedules)
    updateTag(CACHE_TAGS.reportScheduleById(id))
    
return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update schedule'

    console.error('[updateScheduleAction]', message)
    
return { success: false, error: message }
  }
}

export async function deleteScheduleAction(id: string): Promise<ActionResult> {
  try {
    await requirePermission('Reports.Schedule')
    await serverFetch(R.schedules.byId(id), { method: 'DELETE' })
    updateTag(CACHE_TAGS.reportSchedules)
    updateTag(CACHE_TAGS.reportScheduleById(id))
    updateTag(CACHE_TAGS.reportStatistics)
    
return { success: true }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to delete schedule'

    console.error('[deleteScheduleAction]', message)
    
return { success: false, error: message }
  }
}

export async function toggleScheduleAction(id: string, isActive: boolean): Promise<ActionResult<ReportSchedule>> {
  try {
    await requirePermission('Reports.Schedule')
    const data = await serverFetch<ReportSchedule>(R.schedules.toggle(id, isActive), { method: 'PATCH' })

    updateTag(CACHE_TAGS.reportSchedules)
    updateTag(CACHE_TAGS.reportScheduleById(id))
    
return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to toggle schedule'

    console.error('[toggleScheduleAction]', message)
    
return { success: false, error: message }
  }
}

export async function runScheduleNowAction(id: string): Promise<ActionResult> {
  try {
    await requirePermission('Reports.Schedule')
    await serverFetch(R.schedules.run(id), { method: 'POST' })
    updateTag(CACHE_TAGS.reportSchedules)
    updateTag(CACHE_TAGS.reports)
    
return { success: true }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to run schedule'

    console.error('[runScheduleNowAction]', message)
    
return { success: false, error: message }
  }
}

// ─── KPI Actions ──────────────────────────────────────────────────────────────

export async function createKpiAction(payload: CreateKPIDto): Promise<ActionResult<KPI>> {
  try {
    await requirePermission('Reports.Kpis')

    const data = await serverFetch<KPI>(R.kpis.list, {
      method: 'POST',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.reportKpis)
    updateTag(CACHE_TAGS.reportStatistics)
    
return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to create KPI'

    console.error('[createKpiAction]', message)
    
return { success: false, error: message }
  }
}

export async function updateKpiAction(id: string, payload: UpdateKPIDto): Promise<ActionResult<KPI>> {
  try {
    await requirePermission('Reports.Kpis')

    const data = await serverFetch<KPI>(R.kpis.byId(id), {
      method: 'PUT',
      body: JSON.stringify(payload)
    })

    updateTag(CACHE_TAGS.reportKpis)
    updateTag(CACHE_TAGS.reportKpiById(id))
    
return { success: true, data }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to update KPI'

    console.error('[updateKpiAction]', message)
    
return { success: false, error: message }
  }
}

export async function deleteKpiAction(id: string): Promise<ActionResult> {
  try {
    await requirePermission('Reports.Kpis')
    await serverFetch(R.kpis.byId(id), { method: 'DELETE' })
    updateTag(CACHE_TAGS.reportKpis)
    updateTag(CACHE_TAGS.reportKpiById(id))
    updateTag(CACHE_TAGS.reportStatistics)
    
return { success: true }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to delete KPI'

    console.error('[deleteKpiAction]', message)
    
return { success: false, error: message }
  }
}

export async function toggleKpiAction(id: string, isActive: boolean): Promise<ActionResult> {
  try {
    await requirePermission('Reports.Kpis')
    await serverFetch(R.kpis.toggle(id, isActive), { method: 'PATCH' })
    updateTag(CACHE_TAGS.reportKpis)
    updateTag(CACHE_TAGS.reportKpiById(id))
    
return { success: true }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to toggle KPI'

    console.error('[toggleKpiAction]', message)
    
return { success: false, error: message }
  }
}
