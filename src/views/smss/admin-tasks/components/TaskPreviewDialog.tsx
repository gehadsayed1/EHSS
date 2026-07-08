'use client'

import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'

import { useRouter } from 'next/navigation'

import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Divider from '@mui/material/Divider'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'

import type { UnifiedTaskItemDTO } from '@/types/unified-task.types'
import { useDetailPrint } from '@/hooks/useDetailPrint'
import DetailPrintButton from '@/components/shared/DetailPrintButton'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { getSourceTypeColor, getSourceTypeIcon, getSourceTypeLabel, getSourceTypeLabelAr, getStatusColor, getStatusLabel } from '@/views/smss/admin-tasks/constants/unifiedTaskConstants'
import { resolveTaskUrl } from '@/views/smss/admin-tasks/utils/resolveTaskUrl'
import { useSSRSafeDate } from '@/utils/dateFormat'
import TaskPreviewPrintContent from './TaskPreviewPrintContent'

interface Props {
  open: boolean
  onClose: () => void
  row: UnifiedTaskItemDTO
  isAr: boolean
}

const TaskPreviewDialog = ({ open, onClose, row, isAr }: Props) => {
  const router = useRouter()
  const { formatDate } = useSSRSafeDate()

  const { printRef, isPrinting, isReady, handlePrint } = useDetailPrint({ fileName: `AdminTask_${row.taskNumber || row.taskId}` })
  const [printReady, setPrintReady] = useState(false)

  useEffect(() => {
    if (row) setPrintReady(true)
  }, [row])

  const sourceLabel = isAr ? getSourceTypeLabelAr(row.sourceType) : getSourceTypeLabel(row.sourceType)
  const sourceIcon = getSourceTypeIcon(row.sourceType)
  const sourceColor = getSourceTypeColor(row.sourceType)
  const statusColor = getStatusColor(row.status)
  const statusLabel = isAr ? row.statusAr : getStatusLabel(row.status)

  const dueDate = row.dueDate ? new Date(row.dueDate) : null
  const createdAt = row.createdAt ? new Date(row.createdAt) : null

  const dateOpts: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' }
  const dateLocale = isAr ? 'ar-SA' : 'en-US'
  const formattedDue = dueDate ? formatDate(dueDate, dateLocale, dateOpts) : '-'
  const formattedCreated = createdAt ? formatDate(createdAt, dateLocale, dateOpts) : '-'

  const handleNavigate = () => {
    const url = resolveTaskUrl(row, isAr ? 'ar' : 'en')

    if (url) {
      onClose()
      router.push(url)
    }
  }

  const FieldRow = ({ label, value }: { label: string; value: React.ReactNode }) => (
    <Box sx={{ display: 'flex', gap: 2, py: 0.75, alignItems: 'flex-start' }}>
      <Typography variant='caption' color='text.secondary' sx={{ minWidth: 110, fontWeight: 600, flexShrink: 0 }}>
        {label}
      </Typography>
      <Box sx={{ flex: 1 }}>{value}</Box>
    </Box>
  )

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth='sm'
      fullWidth
      slotProps={{ paper: { sx: { borderRadius: '14px', overflow: 'hidden' } } }}
    >
      <DialogTitle sx={{ px: 3, py: 2, display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box
          sx={{
            width: 32,
            height: 32,
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: `${sourceColor}15`
          }}
        >
          <i className={sourceIcon} style={{ fontSize: 16, color: sourceColor }} />
        </Box>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant='h6' fontWeight={700} fontSize='1rem' noWrap>
            {row.title}
          </Typography>
          <Typography variant='caption' color='text.secondary'>
            {row.sourceNumber}
          </Typography>
        </Box>
        <DetailPrintButton
          loading={isPrinting}
          disabled={!printReady || !isReady}
          onClick={handlePrint}
          permission={PERMISSIONS.PRINT.ANY}
        />
        <IconButton onClick={onClose} size='small' sx={{ color: 'text.secondary' }}>
          <i className='ri-close-line' style={{ fontSize: 18 }} />
        </IconButton>
      </DialogTitle>
      <Divider />
      <DialogContent sx={{ px: 3, py: 2 }}>
        <FieldRow
          label={isAr ? 'المصدر' : 'Source'}
          value={
            <Chip
              label={sourceLabel}
              size='small'
              sx={{
                fontWeight: 600,
                fontSize: '0.75rem',
                height: 24,
                bgcolor: `${sourceColor}18`,
                color: sourceColor
              }}
            />
          }
        />
        <FieldRow
          label={isAr ? 'الحالة' : 'Status'}
          value={
            <Chip
              label={statusLabel}
              size='small'
              variant='tonal'
              color={statusColor as any}
              sx={{ fontWeight: 600, fontSize: '0.75rem', height: 24 }}
            />
          }
        />
        {row.myRole && (
          <FieldRow
            label={isAr ? 'دوري' : 'My Role'}
            value={
              <Chip
                label={row.myRole}
                size='small'
                variant='outlined'
                sx={{ fontWeight: 500, fontSize: '0.75rem', height: 24, color: 'text.secondary', borderColor: 'divider' }}
              />
            }
          />
        )}
        {row.assignedToUserName && (
          <FieldRow
            label={isAr ? 'المسند إليه' : 'Assigned To'}
            value={
              <Typography variant='body2' fontWeight={500}>
                {row.assignedToUserName}
              </Typography>
            }
          />
        )}
        {row.assignedToDepartmentName && (
          <FieldRow
            label={isAr ? 'القسم' : 'Department'}
            value={
              <Typography variant='body2' fontWeight={500}>
                {row.assignedToDepartmentName}
              </Typography>
            }
          />
        )}
        <FieldRow
          label={isAr ? 'تاريخ الإنشاء' : 'Created At'}
          value={
            <Typography variant='body2' fontWeight={500}>
              {formattedCreated}
            </Typography>
          }
        />
        <FieldRow
          label={isAr ? 'تاريخ الاستحقاق' : 'Due Date'}
          value={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
              <i className='ri-calendar-event-line' style={{ fontSize: 14, opacity: 0.5 }} />
              <Typography variant='body2' fontWeight={500}>
                {formattedDue}
              </Typography>
            </Box>
          }
        />
        {row.location && (
          <FieldRow
            label={isAr ? 'الموقع' : 'Location'}
            value={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <i className='ri-map-pin-line' style={{ fontSize: 14, opacity: 0.5 }} />
                <Typography variant='body2' fontWeight={500}>
                  {row.location}
                </Typography>
              </Box>
            }
          />
        )}
      </DialogContent>
      <Divider />
      <DialogActions sx={{ px: 3, py: 1.5, gap: 1 }}>
        <Button variant='outlined' color='secondary' onClick={onClose} size='small'>
          {isAr ? 'إغلاق' : 'Close'}
        </Button>
        <Box sx={{ flex: 1 }} />
        <Button variant='outlined' onClick={handleNavigate} size='small' startIcon={<i className='ri-external-link-line' style={{ fontSize: 14 }} />}>
          {isAr ? 'عرض في التطبيق' : 'View in App'}
        </Button>
        <Button variant='contained' color='primary' onClick={handleNavigate} size='small' startIcon={<i className='ri-flashlight-line' style={{ fontSize: 14 }} />}>
          {isAr ? 'تنفيذ الإجراء' : 'Execute Action'}
        </Button>
      </DialogActions>

      {createPortal(
        <div style={{ display: 'none' }}>
          <TaskPreviewPrintContent ref={printRef} row={row} isAr={isAr} />
        </div>,
        document.body
      )}
    </Dialog>
  )
}

export default TaskPreviewDialog
