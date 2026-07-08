'use client'

import { useMemo, useCallback } from 'react'

import Link from 'next/link'

import { Box, Typography, IconButton, Tooltip, TablePagination, Chip, useTheme } from '@mui/material'
import { createColumnHelper, getCoreRowModel, useReactTable } from '@tanstack/react-table'

import { useAuditTranslations } from '@/hooks/useAuditTranslations'
import { useLocale } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import type { AuditFinding } from '@/services/operations-safety-services/audits/types'
import { useSSRSafeDate } from '@/utils/dateFormat'
import { useDictionary } from '@/contexts/DictionaryContext'
import SharedTable from '@/components/table/SharedTable'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

interface MyFindingsTableProps {
  data: AuditFinding[]
  loading: boolean
  pagination: {
    pageIndex: number
    pageSize: number
  }
  totalCount: number
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
  onAction: (finding: AuditFinding) => void
}

const columnHelper = createColumnHelper<AuditFinding>()

const MyFindingsTable = ({
  data,
  loading,
  pagination,
  totalCount,
  onPageChange,
  onPageSizeChange,
  onAction
}: MyFindingsTableProps) => {
  const theme = useTheme()
  const t = useAuditTranslations()
  const { formatDate } = useSSRSafeDate()
  const dictionary = useDictionary()
  const locale = useLocale()
  const isAr = locale === 'ar'
  const langValue = locale || 'en'

  const getStatusConfig = useCallback((status: string | number) => {
    // 1: Open, 2: In Progress, 3: Completed/Pending Approval, 4: Approved, 5: Rejected
    const s = String(status)

    switch (s) {
      case '1':
        return { color: 'error', icon: 'ri-error-warning-line', label: t?.findings?.status?.open || 'Open' }
      case '2':
        return { color: 'info', icon: 'ri-time-line', label: t?.findings?.status?.inProgress || 'In Progress' }
      case '3':
        return { color: 'warning', icon: 'ri-checkbox-circle-line', label: t?.findings?.status?.pendingApproval || 'Pending Approval' }
      case '4':
        return { color: 'success', icon: 'ri-check-double-line', label: t?.findings?.status?.approved || 'Approved' }
      case '5':
        return { color: 'error', icon: 'ri-close-circle-line', label: t?.findings?.status?.rejected || 'Rejected' }
      default:
        return { color: 'default', icon: 'ri-question-line', label: 'Unknown' }
    }
  }, [t])

  const columns = useMemo(() => [
    columnHelper.accessor('id', {
      header: '#',
      cell: info => (
        <Typography variant='caption' sx={{ fontFamily: 'monospace', fontWeight: 600, opacity: 0.6 }}>
          {info.getValue().substring(0, 8)}
        </Typography>
      ),
      meta: { sticky: 'left' }
    }),
    columnHelper.accessor('finding', {
      header: t?.runtimeFindings?.columnFinding || t?.findings?.title || 'Finding',
      cell: info => {
        const row = info.row.original

        return (
          <Box sx={{ maxWidth: 300 }}>
            <Typography color='text.primary' variant='body2' sx={{ fontWeight: 600, mb: 0.5 }}>
              {isAr ? row.findingAr || row.finding : row.finding}
            </Typography>
            <Typography variant='caption' color='text.secondary' className='truncate-2-lines'>
              {isAr ? row.recommendationAr || row.recommendation : row.recommendation}
            </Typography>
          </Box>
        )
      }
    }),
    columnHelper.accessor('dueDate', {
      header: t?.runtimeFindings?.columnDueDate || t?.shared?.common?.dueDate || 'Due Date',
      cell: info => {
        if (!info.getValue()) return '—'
        const dateObj = new Date(info.getValue()!)
        const currentLocale = langValue === 'ar' ? 'ar-EG' : 'en-US'
        const isOverdue = dateObj < new Date() && info.row.original.status !== '4'

        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <i className='ri-calendar-event-line' style={{ fontSize: 16, opacity: 0.5, color: isOverdue ? theme.palette.error.main : 'inherit' }} />
            <Typography variant='body2' sx={{ fontWeight: isOverdue ? 700 : 500, color: isOverdue ? 'error.main' : 'text.primary' }}>
              {formatDate(dateObj, currentLocale, { day: 'numeric', month: 'short', year: 'numeric' })}
            </Typography>
          </Box>
        )
      }
    }),
    columnHelper.accessor('status', {
      header: t?.runtimeFindings?.columnStatus || t?.table?.columns?.status || 'Status',
      cell: info => {
        const config = getStatusConfig(info.getValue())

        return (
          <Chip
            size='small'
            label={config.label}
            color={config.color as any}
            variant='tonal'
            icon={<i className={config.icon} style={{ fontSize: 14 }} />}
            sx={{ fontWeight: 600, borderRadius: '8px' }}
          />
        )
      }
    }),
    columnHelper.display({
      id: 'actions',
      header: t?.table?.columns?.actions || 'Actions',
      cell: info => {
        const finding = info.row.original
        const canPerform = finding.status === '1' || finding.status === '2' || finding.status === '5'

        return (
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
            <Tooltip title={t?.common?.view || 'View Details'} arrow>
              <IconButton size='small' color='primary' onClick={() => onAction(finding)}>
                <i className='ri-eye-line' style={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>

            {canPerform && (
              <PermissionGate permission={PERMISSIONS.AUDITS.EDIT}>
                <Tooltip title={t?.audit?.actions?.perform || 'Perform Action'} arrow>
                  <IconButton size='small' color='success' onClick={() => onAction(finding)}>
                    <i className='ri-play-circle-line' style={{ fontSize: 18 }} />
                  </IconButton>
                </Tooltip>
              </PermissionGate>
            )}

            <Tooltip title={t?.audit?.common?.view || 'View Audit'} arrow>
              <Link href={`/${langValue}/operations-safety/audits/${finding.auditId}`}>
                <IconButton size='small' sx={{ color: 'text.secondary' }}>
                  <i className='ri-external-link-line' style={{ fontSize: 18 }} />
                </IconButton>
              </Link>
            </Tooltip>
          </Box>
        )
      },
      meta: { sticky: 'right' }
    })
  ], [t, isAr, langValue, formatDate, theme, onAction, getStatusConfig])

  const table = useReactTable({
    data: data || [],
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    filterFns: {
      fuzzy: () => true
    }
  })

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <SharedTable
        table={table}
        loading={loading}
        columnsCount={columns.length}
        emptyMessage={t?.findings?.noFindings || 'No findings assigned to you.'}
        loadingMessage={dictionary['shared']?.Loading || 'Loading...'}
      />
      <TablePagination
        component='div'
        count={totalCount}
        page={pagination.pageIndex}
        onPageChange={(_, page) => onPageChange(page)}
        rowsPerPage={pagination.pageSize}
        onRowsPerPageChange={e => onPageSizeChange(Number(e.target.value))}
        rowsPerPageOptions={[5, 10, 25, 50]}
        labelRowsPerPage={dictionary['shared']?.Rows_Per_Page || 'Rows per page'}
      />
    </Box>
  )
}

export default MyFindingsTable
