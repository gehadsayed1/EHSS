'use client'

import { useMemo } from 'react'

import Link from 'next/link'

import { Box, Typography, IconButton, Tooltip, TablePagination } from '@mui/material'
import { createColumnHelper, getCoreRowModel, useReactTable } from '@tanstack/react-table'

import { useAuditTranslations } from '@/hooks/useAuditTranslations'
import { useLocale } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import type { AuditListItemDTO } from '@/services/operations-safety-services/audits/types'
import { useSSRSafeDate } from '@/utils/dateFormat'
import { useDictionary } from '@/contexts/DictionaryContext'
import SharedTable from '@/components/table/SharedTable'

interface AuditTableProps {
  data: AuditListItemDTO[]
  loading: boolean
  error: string | null
  pagination: {
    pageIndex: number
    pageSize: number
  }
  totalCount: number
  langValue: string
  onEdit: (audit: AuditListItemDTO) => void
  onDelete: (id: string, number: string) => void
  onView: (audit: AuditListItemDTO) => void
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
}

const columnHelper = createColumnHelper<AuditListItemDTO>()

const AuditTable = ({
  data,
  loading,
  error,
  pagination,
  totalCount,
  langValue,
  onEdit,
  onDelete,
  onView,
  onPageChange,
  onPageSizeChange
}: AuditTableProps) => {
  const t = useAuditTranslations()
  const { formatDate, formatTime } = useSSRSafeDate()
  const dictionary = useDictionary()
  const locale = useLocale()
  const isAr = locale === 'ar'

  const getStatusColor = (statusName: string) => {
    switch (statusName?.toLowerCase()) {
      case 'closed': return 'text.secondary'
      case 'in progress': return 'info.main'
      case 'scheduled': return 'primary.main'
      case 'draft': return 'warning.main'
      case 'cancelled': return 'error.main'
      default: return 'text.secondary'
    }
  }

  const getStatusIcon = (statusName: string) => {
    switch (statusName?.toLowerCase()) {
      case 'closed': return 'ri-lock-fill'
      case 'in progress': return 'ri-loader-4-fill'
      case 'scheduled': return 'ri-calendar-event-fill'
      case 'draft': return 'ri-edit-2-fill'
      case 'cancelled': return 'ri-close-circle-fill'
      default: return 'ri-question-fill'
    }
  }

  const columns = useMemo(() => [
    columnHelper.accessor('auditNumber', {
      header: t?.table?.columns?.number || 'Number',
      cell: info => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
          <i className='ri-file-search-line' style={{ fontSize: 13, color: 'var(--mui-palette-primary-main)', opacity: 0.8 }} />
          <Typography variant='caption' color='primary.main' fontWeight={700} sx={{ fontFamily: 'monospace' }}>
            {info.getValue()}
          </Typography>
        </Box>
      ),
      meta: { sticky: 'left' }
    }),
    columnHelper.accessor('auditTypeName', {
      header: t?.table?.columns?.type || 'Type',
      cell: info => {
        const row = info.row.original

        return (
          <Typography color='text.primary' variant='body2' sx={{ fontWeight: 600 }}>
            {isAr ? row.auditTypeNameAr : row.auditTypeName}
          </Typography>
        )
      }
    }),
    columnHelper.display({
      id: 'location',
      header: t?.table?.columns?.location || 'Location',
      cell: () => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
          <i className='ri-map-pin-line' style={{ fontSize: 13, opacity: 0.5 }} />
          <Typography variant='body2'>Location Placeholder</Typography>
        </Box>
      )
    }),
    columnHelper.accessor('departmentName', {
      header: (dictionary['navigation'] as any)?.labels?.department || 'Department',
      cell: info => {
        const row = info.row.original


return (
          <Typography variant='body2'>
            {isAr ? row.departmentNameAr : row.departmentName}
          </Typography>
        )
      }
    }),
    columnHelper.accessor('auditDate', {
      header: t?.table?.columns?.date || 'Date',
      cell: info => {
        const dateObj = new Date(info.getValue())
        const currentLocale = langValue === 'ar' ? 'ar-EG' : 'en-US'

        return (
          <>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.25 }}>
              <i className='ri-calendar-line' style={{ fontSize: 13, opacity: 0.5 }} />
              <Typography variant='body2' sx={{ fontWeight: 600 }}>
                {formatDate(dateObj, currentLocale, { day: 'numeric', month: 'short', year: 'numeric' })}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
              <i className='ri-time-line' style={{ fontSize: 13, opacity: 0.5 }} />
              <Typography variant='caption' color='text.secondary'>
                {formatTime(dateObj, currentLocale, { hour: '2-digit', minute: '2-digit', hour12: true })}
              </Typography>
            </Box>
          </>
        )
      }
    }),
    columnHelper.accessor('statusName', {
      header: t?.table?.columns?.status || 'Status',
      cell: info => {
        const row = info.row.original


return (
          <Box sx={{ color: getStatusColor(row.statusName), display: 'inline-flex', alignItems: 'center', gap: 1, fontWeight: 600, fontSize: '0.75rem' }}>
            <i className={getStatusIcon(row.statusName)} style={{ fontSize: 14 }} />
            {isAr ? row.statusNameAr : row.statusName}
          </Box>
        )
      }
    }),
    columnHelper.display({
      id: 'actions',
      header: t?.table?.columns?.actions || 'Actions',
      cell: info => {
        const audit = info.row.original


return (
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
            <Tooltip title={t?.common?.view || 'View'} arrow>
              <Link href={`/${langValue}/operations-safety/audits/${audit.id}`}>
                <IconButton size='small' sx={{ color: 'primary.main' }}>
                  <i className='ri-eye-line' style={{ fontSize: 16 }} />
                </IconButton>
              </Link>
            </Tooltip>
            <Tooltip title={t?.common?.edit || 'Edit'} arrow>
              <IconButton size='small' sx={{ color: 'warning.main' }} onClick={() => onEdit(audit)}>
                <i className='ri-edit-line' style={{ fontSize: 16 }} />
              </IconButton>
            </Tooltip>
            <Tooltip title={t?.common?.delete || 'Delete'} arrow>
              <IconButton size='small' sx={{ color: 'error.main' }} onClick={() => onDelete(audit.id, audit.auditNumber)}>
                <i className='ri-delete-bin-line' style={{ fontSize: 16 }} />
              </IconButton>
            </Tooltip>
          </Box>
        )
      },
      meta: { sticky: 'right' }
    })
  ], [t, isAr, dictionary, langValue, formatDate, formatTime, onEdit, onDelete])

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
        onRowClick={onView}
        emptyMessage={t?.table?.noAudits || 'No audits available'}
        loadingMessage={dictionary['shared']?.Loading || 'Loading...'}
      />
      <TablePagination
        component='div'
        count={totalCount}
        page={pagination.pageIndex}
        onPageChange={(_, page) => onPageChange(page)}
        rowsPerPage={pagination.pageSize}
        onRowsPerPageChange={e => onPageSizeChange(Number(e.target.value))}
        rowsPerPageOptions={[5, 10, 25]}
        labelRowsPerPage={dictionary['shared']?.Rows_Per_Page || 'Rows per page'}
      />
    </Box>
  )
}

export default AuditTable
