import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import type { AuditDataType } from './types'

/**
 * Export audit list to Excel.
 */
export const exportAuditsToExcel = async (params: any = {}): Promise<void> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.operationsSafety.audits.exportExcel, {
      params,
      responseType: 'blob'
    })

    const blob = new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.setAttribute('download', `Audits-Report-${new Date().toISOString().split('T')[0]}.xlsx`)
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(url)
  } catch (error) {
    console.error('Error exporting audits to excel:', error)
    throw error
  }
}

/**
 * Fetch full audit report data for PDF generation.
 */
export const getAuditReportData = async (id: string | number): Promise<AuditDataType> => {
  try {
    const response = await axiosInstance.get(`${ENDPOINT_PATHS.operationsSafety.audits.byId(id)}/report`)

    return response.data
  } catch (error) {
    console.error('Error fetching audit report data:', error)
    // Fallback to standard details if /report endpoint is not available
    const fallback = await axiosInstance.get(ENDPOINT_PATHS.operationsSafety.audits.byId(id))
    return fallback.data
  }
}
