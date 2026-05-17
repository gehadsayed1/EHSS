'use client'

import { useCallback, useMemo, useState } from 'react'

import Link from 'next/link'

import { Box, Typography, IconButton, Tooltip, TablePagination, Chip, useTheme, alpha, Menu, MenuItem, ListItemIcon, ListItemText, Dialog } from '@mui/material'
import { createColumnHelper, getCoreRowModel, useReactTable } from '@tanstack/react-table'
import { FileSearch, ExternalLink, Paperclip, Eye, X } from 'lucide-react'

import { useAuditTranslations } from '@/hooks/useAuditTranslations'
import { useLocale } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import type { AuditFinding } from '@/services/operations-safety-services/audits/types'
import { useSSRSafeDate } from '@/utils/dateFormat'
import { useDictionary } from '@/contexts/DictionaryContext'
import SharedTable from '@/components/table/SharedTable'
import { getAuditStatusChipColor, normalizeAuditStatusKey } from '../utils/auditStatus'

interface FindingsTableProps {
  data: AuditFinding[]
  loading: boolean
  pagination: {
    pageIndex: number
    pageSize: number
  }
  totalCount: number
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
  onAction?: (finding: AuditFinding) => void
}

const columnHelper = createColumnHelper<AuditFinding>()

const FindingsTable = ({
  data,
  loading,
  pagination,
  totalCount,
  onPageChange,
  onPageSizeChange,
  onAction
}: FindingsTableProps) => {
  const theme = useTheme()
  const t = useAuditTranslations()
  const { formatDate } = useSSRSafeDate()
  const dictionary = useDictionary()
  const locale = useLocale()
  const isAr = locale === 'ar'
  const langValue = locale || 'en'

  const [attachmentAnchorEl, setAttachmentAnchorEl] = useState<null | HTMLElement>(null)
  const [activeAttachments, setActiveAttachments] = useState<string[]>([])
  const [previewImage, setPreviewImage] = useState<string | null>(null)

  const baseUrl = process.env.NEXT_PUBLIC_API_URL || ''

  const getFullUrl = useCallback(
    (path: string) => {
      if (!path) return ''
      if (path.startsWith('http')) return path
      const base = baseUrl.replace(/\/api\/?$/, '').replace(/\/+$/, '')
      const p = path.startsWith('/') ? path : `/${path}`

      return `${base}${p}`
    },
    [baseUrl]
  )

  const isImage = (url: string) => {
    const ext = url.split('.').pop()?.toLowerCase() || ''

    return ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg'].includes(ext)
  }

  const getStatusIcon = (status: string | number | undefined, statusName?: string) => {
    switch (normalizeAuditStatusKey(status, statusName)) {
      case 'open':
        return <i className='ri-error-warning-line' style={{ fontSize: 14 }} />
      case 'closed':
      case 'completed':
      case 'signed':
        return <i className='ri-checkbox-circle-line' style={{ fontSize: 14 }} />
      case 'in progress':
        return <i className='ri-time-line' style={{ fontSize: 14 }} />
      default:
        return undefined
    }
  }

  const columns = useMemo(() => [
    columnHelper.accessor('auditId' as any, {
      header: (isAr ? 'رقم التقرير' : 'Audit No'),
      cell: info => {
        const row = info.row.original as any
        const auditNumber = row.auditNumber || row.auditId?.substring(0, 8) || '—'

        return (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <FileSearch size={14} style={{ opacity: 0.5 }} />
            <Link href={`/${langValue}/operations-safety/audits/${info.getValue()}`}>
              <Typography variant='body2' fontWeight={700} color='primary.main' sx={{ '&:hover': { textDecoration: 'underline' } }}>
                {auditNumber}
              </Typography>
            </Link>
          </Box>
        )
      },
      meta: { sticky: 'left' }
    }),
    columnHelper.accessor('finding', {
      header: t?.runtimeFindings?.columnFinding || (isAr ? 'المخالفة' : 'Finding'),
      cell: info => {
        const row = info.row.original

        return (
          <Box
            sx={{ maxWidth: 350, cursor: onAction ? 'pointer' : 'default' }}
            onClick={() => onAction?.(row)}
          >
            <Typography color='text.primary' variant='body2' sx={{ fontWeight: 600, mb: 0.5 }}>
              {isAr ? row.findingAr || row.finding : row.finding}
            </Typography>
            {row.recommendation && (
              <Typography variant='caption' color='text.secondary' className='truncate-2-lines' sx={{ display: 'block' }}>
                {isAr ? row.recommendationAr || row.recommendation : row.recommendation}
              </Typography>
            )}
          </Box>
        )
      }
    }),
    columnHelper.accessor('assignedToUserName', {
      header: t?.runtimeFindings?.columnAssignee || (isAr ? 'المسؤول' : 'Assignee'),
      cell: info => (
        <Box>
          <Typography variant='body2' fontWeight={600}>
            {info.getValue() || (isAr ? 'غير معين' : 'Unassigned')}
          </Typography>
          {info.row.original.assignedToDepartmentName && (
            <Typography variant='caption' color='text.secondary' sx={{ display: 'block' }}>
              {info.row.original.assignedToDepartmentName}
            </Typography>
          )}
        </Box>
      )
    }),
    columnHelper.accessor('dueDate', {
      header: t?.runtimeFindings?.columnDueDate || (isAr ? 'تاريخ الاستحقاق' : 'Due Date'),
      cell: info => {
        const dateStr = info.getValue() || info.row.original.createdAt

        if (!dateStr) return '—'

        const dateObj = new Date(dateStr)
        const currentLocale = langValue === 'ar' ? 'ar-EG' : 'en-US'
        const isOverdue = info.getValue() && dateObj < new Date() && String(info.row.original.status) !== '4'

        return (
          <Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <i className='ri-calendar-event-line' style={{ fontSize: 16, opacity: 0.5, color: isOverdue ? theme.palette.error.main : 'inherit' }} />
              <Typography variant='body2' sx={{ fontWeight: isOverdue ? 700 : 500, color: isOverdue ? 'error.main' : 'text.primary' }}>
                {formatDate(dateObj, currentLocale, { day: 'numeric', month: 'short', year: 'numeric' })}
              </Typography>
            </Box>
            {!info.getValue() && (
              <Typography variant='caption' color='text.disabled' sx={{ fontSize: '0.65rem' }}>
                {isAr ? 'تاريخ الإنشاء' : 'Created At'}
              </Typography>
            )}
          </Box>
        )
      }
    }),
    columnHelper.display({
      id: 'attachments',
      header: t?.runtimeFindings?.columnAttachments || (isAr ? 'مرفقات' : 'Attachments'),
      cell: info => {
        const row = info.row.original
        const attachments = row.attachments || (row.attachmentUrl ? [row.attachmentUrl] : [])
        const hasAttachments = attachments.length > 0

        return hasAttachments ? (
          <Tooltip title={isAr ? 'عرض المرفقات' : 'View Attachments'}>
            <IconButton
              size='small'
              color='primary'
              onClick={e => {
                e.stopPropagation()

                if (attachments.length === 1 && isImage(attachments[0])) {
                  setPreviewImage(getFullUrl(attachments[0]))
                } else {
                  setAttachmentAnchorEl(e.currentTarget)
                  setActiveAttachments(attachments)
                }
              }}
            >
              <Paperclip size={18} />
            </IconButton>
          </Tooltip>
        ) : (
          '—'
        )
      }
    }),
    columnHelper.accessor('statusName', {
      header: t?.runtimeFindings?.columnStatus || (isAr ? 'الحالة' : 'Status'),
      cell: info => {
        const row = info.row.original
        const label = isAr ? row.statusNameAr || row.statusName : row.statusName
        const color = getAuditStatusChipColor(row.status, row.statusName)

        return (
          <Chip
            size='small'
            label={label}
            color={color}
            variant='outlined'
            icon={getStatusIcon(row.status, row.statusName)}
            sx={{
              fontWeight: 700,
              bgcolor: (theme: any) =>
                alpha(theme.palette[color === 'default' ? 'grey' : color].main || theme.palette.primary.main, 0.15),
              borderColor: (theme: any) =>
                alpha(theme.palette[color === 'default' ? 'grey' : color].main || theme.palette.primary.main, 0.3),
              '& .MuiChip-icon': { color: 'inherit' }
            }}
          />
        )
      }
    })
  ], [t, isAr, langValue, formatDate, theme, onAction, getFullUrl])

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
        emptyMessage={t?.findings?.noFindings || (isAr ? 'لا توجد ملاحظات' : 'No findings found.')}
        loadingMessage={dictionary['shared']?.Loading || 'Loading...'}
      />

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
        <TablePagination
          component='div'
          count={totalCount}
          page={pagination.pageIndex}
          onPageChange={(_, page) => onPageChange(page)}
          rowsPerPage={pagination.pageSize}
          onRowsPerPageChange={e => onPageSizeChange(Number(e.target.value))}
          rowsPerPageOptions={[10, 25, 50]}
          labelRowsPerPage={dictionary['shared']?.Rows_Per_Page || (isAr ? 'عدد الصفوف:' : 'Rows per page:')}
        />
      </Box>

      {/* Attachments Menu */}
      <Menu
        anchorEl={attachmentAnchorEl}
        open={Boolean(attachmentAnchorEl)}
        onClose={() => setAttachmentAnchorEl(null)}
        PaperProps={{
          sx: { borderRadius: '12px', minWidth: 200, mt: 1, boxShadow: theme => theme.shadows[10] }
        }}
      >
        <Box sx={{ px: 4, py: 2, borderBottom: 1, borderColor: 'divider', mb: 1 }}>
          <Typography variant='subtitle2' fontWeight={700}>
            {isAr ? 'المرفقات' : 'Attachments'} ({activeAttachments.length})
          </Typography>
        </Box>
        {activeAttachments.map((url, idx) => {
          const fileName = url.split('/').pop()?.split('_').pop() || `File ${idx + 1}`
          const isImg = isImage(url)

          return (
            <MenuItem
              key={idx}
              onClick={() => {
                if (isImg) {
                  setPreviewImage(getFullUrl(url))
                } else {
                  window.open(getFullUrl(url), '_blank')
                }

                setAttachmentAnchorEl(null)
              }}
              sx={{ py: 2 }}
            >
              <ListItemIcon>{isImg ? <Eye size={16} /> : <ExternalLink size={16} />}</ListItemIcon>
              <ListItemText
                primary={fileName}
                primaryTypographyProps={{ variant: 'body2', noWrap: true, sx: { maxWidth: 200 } }}
                secondary={isImg ? (isAr ? 'معاينة الصورة' : 'Preview Image') : isAr ? 'فتح في نافذة جديدة' : 'Open in new tab'}
              />
            </MenuItem>
          )
        })}
      </Menu>

      {/* Image Preview Dialog */}
      <Dialog
        open={Boolean(previewImage)}
        onClose={() => setPreviewImage(null)}
        maxWidth='md'
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: 'background.paper',
            borderRadius: '16px',
            overflow: 'hidden',
            boxShadow: theme => theme.shadows[24],
            m: 4,
            minHeight: 200
          }
        }}
      >
        <Box sx={{ position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center', bgcolor: '#000', minHeight: 300 }}>
          <IconButton
            onClick={() => setPreviewImage(null)}
            sx={{
              position: 'absolute',
              right: 12,
              top: 12,
              zIndex: 10,
              bgcolor: 'rgba(0,0,0,0.5)',
              color: 'white',
              '&:hover': { bgcolor: 'rgba(0,0,0,0.7)' }
            }}
          >
            <X size={20} />
          </IconButton>
          <img
            src={previewImage || ''}
            alt='Preview'
            style={{
              maxWidth: '100%',
              maxHeight: '85vh',
              display: 'block',
              objectFit: 'contain'
            }}
          />
        </Box>
      </Dialog>
    </Box>
  )
}

export default FindingsTable
