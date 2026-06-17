'use client'

import { useMemo } from 'react'

import { Box, Typography, IconButton, Tooltip, TablePagination, Chip } from '@mui/material'
import { createColumnHelper, getCoreRowModel, useReactTable } from '@tanstack/react-table'

import { useAuditTranslations } from '@/hooks/useAuditTranslations'
import { useLocale } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import type { AuditListItemDTO } from '@/services/operations-safety-services/audits/types'
import { useSSRSafeDate } from '@/utils/dateFormat'
import { useDictionary } from '@/contexts/DictionaryContext'
import SharedTable from '@/components/table/SharedTable'
import { getAuditStatusChipColor } from './utils/auditStatus'
import { getCategoryMeta, inferAuditCategory, type AuditCategory } from './utils/auditTypeCategory'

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

const formatAuditors = (row: AuditListItemDTO, isAr: boolean) => {
  const internal = row.auditorNames?.filter(Boolean) || []
  const external = row.externalAuditorNames?.filter(Boolean) || []
  const names = [...internal, ...external]

  if (names.length > 0) return names.join(isAr ? '، ' : ', ')

  return null
}

const AuditTable = ({
  data,
  loading,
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
  const cols = t?.table?.columns || {}
  const { formatDate, formatTime } = useSSRSafeDate()
  const dictionary = useDictionary()
  const locale = useLocale()
  const isAr = locale === 'ar'

  const columns = useMemo(
    () => [
      columnHelper.accessor('auditNumber', {
        header: cols.number || 'Number',
        cell: info => (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
            <i
              className='ri-file-search-line'
              style={{ fontSize: 13, color: 'var(--mui-palette-primary-main)', opacity: 0.8 }}
            />
            <Typography variant='body2' color='primary.main' fontWeight={700} sx={{ fontFamily: 'monospace' }}>
              {info.getValue()}
            </Typography>
          </Box>
        ),
        meta: { sticky: 'left' }
      }),
      columnHelper.display({
        id: 'auditType',
        header: cols.type || (isAr ? 'نوع التدقيق' : 'Audit type'),
        cell: ({ row }) => {
          const category = inferAuditCategory(row.original)

          const label = isAr
            ? row.original.auditTypeNameAr || row.original.auditTypeName
            : row.original.auditTypeName || row.original.auditTypeNameAr

          if (category) {
            const meta = getCategoryMeta(category as AuditCategory, isAr)

            return (
              <Chip
                size='small'
                label={meta.label}
                color={category === 'administrative' ? 'info' : 'warning'}
                variant='tonal'
                sx={{ fontWeight: 600 }}
              />
            )
          }

          return (
            <Typography variant='body2' fontWeight={600}>
              {label || '—'}
            </Typography>
          )
        }
      }),
      columnHelper.display({
        id: 'template',
        header: cols.template || (isAr ? 'القالب' : 'Template'),
        cell: ({ row }) => {
          const name = isAr
            ? row.original.templateNameAr || row.original.templateName || row.original.nameAr || row.original.name
            : row.original.templateName || row.original.name || row.original.templateNameAr || row.original.nameAr

          return (
            <Typography variant='body2' fontWeight={500} sx={{ maxWidth: 200 }} noWrap title={name || ''}>
              {name || '—'}
            </Typography>
          )
        }
      }),
      columnHelper.display({
        id: 'department',
        header: cols.department || (isAr ? 'القسم' : 'Department'),
        cell: ({ row }) => (
          <Typography variant='body2'>
            {isAr
              ? row.original.departmentNameAr || row.original.departmentName
              : row.original.departmentName || row.original.departmentNameAr || '—'}
          </Typography>
        )
      }),
      columnHelper.display({
        id: 'auditors',
        header: cols.auditors || (isAr ? 'المراجعون' : 'Auditors'),
        cell: ({ row }) => {
          const label = formatAuditors(row.original, isAr)

          return (
            <Typography
              variant='body2'
              color={label ? 'text.primary' : 'text.secondary'}
              sx={{ maxWidth: 180 }}
              noWrap
              title={label || ''}
            >
              {label || (isAr ? 'غير معيّن' : 'Unassigned')}
            </Typography>
          )
        }
      }),
      columnHelper.display({
        id: 'findingsCount',
        header: cols.findingsCount || (isAr ? 'الملاحظات' : 'Findings'),
        cell: ({ row }) => {
          const count = row.original.findings?.length ?? 0

          return (
            <Chip
              size='small'
              label={count}
              color={count > 0 ? 'primary' : 'default'}
              variant={count > 0 ? 'tonal' : 'outlined'}
              sx={{ fontWeight: 700, minWidth: 32 }}
            />
          )
        }
      }),
      columnHelper.accessor('auditDate', {
        header: cols.date || (isAr ? 'تاريخ المراجعة' : 'Audit date'),
        cell: info => {
          const dateObj = new Date(info.getValue())
          const currentLocale = langValue === 'ar' ? 'ar-EG' : 'en-US'

          return (
            <Box>
              <Typography variant='body2' sx={{ fontWeight: 600 }}>
                {formatDate(dateObj, currentLocale, { day: 'numeric', month: 'short', year: 'numeric' })}
              </Typography>
              <Typography variant='caption' color='text.secondary'>
                {formatTime(dateObj, currentLocale, { hour: '2-digit', minute: '2-digit', hour12: true })}
              </Typography>
            </Box>
          )
        }
      }),
      columnHelper.display({
        id: 'status',
        header: cols.status || (isAr ? 'الحالة' : 'Status'),
        cell: ({ row }) => {
          const statusLabel = isAr
            ? row.original.statusNameAr || row.original.statusName
            : row.original.statusName || row.original.statusNameAr

          const statusEmoji = row.original.statusColor?.trim()

          return (
            <Chip
              size='small'
              label={
                statusEmoji ? (
                  <Box component='span' sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
                    <span>{statusEmoji}</span>
                    <span>{statusLabel}</span>
                  </Box>
                ) : (
                  statusLabel
                )
              }
              color={getAuditStatusChipColor(row.original.status, row.original.statusName)}
              variant='outlined'
              sx={{ fontWeight: 600 }}
            />
          )
        }
      }),
      columnHelper.accessor('createdByName', {
        header: cols.createdBy || (isAr ? 'أنشئ بواسطة' : 'Created by'),
        cell: info => (
          <Typography variant='body2' color='text.secondary'>
            {info.getValue() || '—'}
          </Typography>
        )
      }),
      columnHelper.display({
        id: 'actions',
        header: cols.actions || (isAr ? 'إجراءات' : 'Actions'),
        cell: info => {
          const audit = info.row.original

          return (
            <Box
              sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}
              onClick={e => e.stopPropagation()}
            >
              <Tooltip title={t?.common?.view || 'View'} arrow>
                <IconButton
                  size='small'
                  sx={{ color: 'primary.main' }}
                  onClick={() => onView(audit)}
                >
                  <i className='ri-eye-line' style={{ fontSize: 16 }} />
                </IconButton>
              </Tooltip>
              <PermissionGate permission={PERMISSIONS.AUDITS.EDIT}>
                <Tooltip title={t?.common?.edit || 'Edit'} arrow>
                  <IconButton
                    size='small'
                    sx={{ color: 'warning.main' }}
                    onClick={() => onEdit(audit)}
                  >
                    <i className='ri-edit-line' style={{ fontSize: 16 }} />
                  </IconButton>
                </Tooltip>
              </PermissionGate>
              <PermissionGate permission={PERMISSIONS.AUDITS.DELETE}>
                <Tooltip title={t?.common?.delete || 'Delete'} arrow>
                  <IconButton
                    size='small'
                    sx={{ color: 'error.main' }}
                    onClick={() => onDelete(audit.id, audit.auditNumber)}
                  >
                    <i className='ri-delete-bin-line' style={{ fontSize: 16 }} />
                  </IconButton>
                </Tooltip>
              </PermissionGate>
            </Box>
          )
        },
        meta: { sticky: 'right' }
      })
    ],
    [cols, isAr, formatDate, formatTime, onDelete, onEdit, onView, t?.common]
  )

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
        loadingMessage={(dictionary['shared'] as { Loading?: string })?.Loading || 'Loading...'}
      />
      <TablePagination
        component='div'
        count={totalCount}
        page={pagination.pageIndex}
        onPageChange={(_, page) => onPageChange(page)}
        rowsPerPage={pagination.pageSize}
        onRowsPerPageChange={e => onPageSizeChange(Number(e.target.value))}
        rowsPerPageOptions={[5, 10, 25]}
        labelRowsPerPage={(dictionary['shared'] as { Rows_Per_Page?: string })?.Rows_Per_Page || 'Rows per page'}
      />
    </Box>
  )
}

export default AuditTable
