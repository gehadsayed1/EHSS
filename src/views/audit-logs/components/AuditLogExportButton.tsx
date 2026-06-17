'use client'

/**
 * AuditLogExportButton — triggers CSV export with current filters.
 *
 * Calls GET /AuditLogs/export with the active filter params.
 * Creates a temporary anchor element to trigger the browser download.
 * Shows loading state during the request.
 */

import { useState } from 'react'

import { Button, CircularProgress, Tooltip } from '@mui/material'

import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

import { exportAuditLogs } from '../services/auditLog.api'
import type { AuditLogFilters } from '../types/auditLog.types'
import { useAuditLogTranslations } from '../hooks/useAuditLogTranslations'

type Props = {
  filters: AuditLogFilters
}

const AuditLogExportButton = ({ filters }: Props) => {
  const t = useAuditLogTranslations()
  const [loading, setLoading] = useState(false)

  const handleExport = async () => {
    setLoading(true)

    try {
      const blob = await exportAuditLogs({
        from: filters.from || undefined,
        to: filters.to || undefined,
        userId: filters.userId || undefined,
        entityName: filters.entityName || undefined,
        isSuccess: filters.isSuccess ? filters.isSuccess === 'true' : undefined
      })

      // Create a temporary URL and trigger download
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')

      anchor.href = url
      anchor.download = `audit-logs-${new Date().toISOString().slice(0, 10)}.csv`
      document.body.appendChild(anchor)
      anchor.click()
      document.body.removeChild(anchor)
      URL.revokeObjectURL(url)
    } catch (err) {
      console.error('[AuditLogExportButton] Export failed:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <PermissionGate permission={PERMISSIONS.AUDIT_LOG.EXPORT}>
      <Tooltip title={t.export.tooltip}>
        <span>
          <Button
            variant='outlined'
            size='small'
            onClick={handleExport}
            disabled={loading}
            startIcon={loading ? <CircularProgress size={14} color='inherit' /> : <i className='ri-download-2-line' />}
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '10px', height: 40, px: 2 }}
          >
            {loading ? t.export.loading : t.export.button}
          </Button>
        </span>
      </Tooltip>
    </PermissionGate>
  )
}

export default AuditLogExportButton
