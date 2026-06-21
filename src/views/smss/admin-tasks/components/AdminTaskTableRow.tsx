'use client'

import { Fragment, useState } from 'react'

import { useRouter } from 'next/navigation'

import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import TableCell from '@mui/material/TableCell'
import TableRow from '@mui/material/TableRow'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { useTheme } from '@mui/material/styles'

import type { UnifiedTaskItemDTO } from '@/types/unified-task.types'
import {
  getSourceTypeLabel,
  getSourceTypeLabelAr,
  getSourceTypeIcon,
  getSourceTypeColor,
  getStatusLabel,
  getStatusColor
} from '@/views/smss/admin-tasks/constants/unifiedTaskConstants'
import { resolveTaskUrl } from '@/views/smss/admin-tasks/utils/resolveTaskUrl'
import { useSSRSafeDate } from '@/utils/dateFormat'
import TaskPreviewDialog from './TaskPreviewDialog'

interface Props {
  row: UnifiedTaskItemDTO
  isAr: boolean
}

const AdminTaskTableRow = ({ row, isAr }: Props) => {
  const router = useRouter()
  const theme = useTheme()
  const { formatDate } = useSSRSafeDate()
  const [previewOpen, setPreviewOpen] = useState(false)

  const sourceLabel = isAr ? getSourceTypeLabelAr(row.sourceType) : getSourceTypeLabel(row.sourceType)
  const sourceIcon = getSourceTypeIcon(row.sourceType)
  const sourceColor = getSourceTypeColor(row.sourceType)
  const statusLabel = isAr ? row.statusAr : getStatusLabel(row.status)
  const statusColor = getStatusColor(row.status)

  const priorityConfig: Record<number, { label: string; labelAr: string; color: string }> = {
    0: { label: 'Low', labelAr: 'منخفضة', color: 'success.main' },
    1: { label: 'Medium', labelAr: 'متوسطة', color: 'warning.main' },
    2: { label: 'High', labelAr: 'عالية', color: 'error.main' }
  }

  const priorityLabel = row.priority !== null && row.priority !== undefined
    ? (isAr ? priorityConfig[row.priority]?.labelAr : priorityConfig[row.priority]?.label) ?? '-'
    : '-'

  const priorityColor = row.priority !== null && row.priority !== undefined
    ? priorityConfig[row.priority]?.color ?? 'text.secondary'
    : 'text.disabled'

  const dueDate = row.dueDate ? new Date(row.dueDate) : null
  const isOverdue = dueDate && dueDate < new Date() && row.status !== 4 && row.status !== 5 && row.status !== 6

  const formattedDueDate = dueDate
    ? formatDate(dueDate, isAr ? 'ar-SA' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric' })
    : '-'

  const createdDate = row.createdAt ? new Date(row.createdAt) : null

  const formattedCreatedDate = createdDate
    ? formatDate(createdDate, isAr ? 'ar-SA' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric' })
    : '-'

  return (
    <>
      <TableRow
      hover
      sx={{
        cursor: 'pointer',
        transition: 'background-color 0.15s',
        '&:last-child td': { border: 0 }
      }}
      onClick={() => {
        const url = resolveTaskUrl(row, isAr ? 'ar' : 'en')

        if (url) router.push(url)
      }}
    >
      <TableCell
        sx={{
          position: 'sticky',
          left: 0,
          zIndex: 1,
          bgcolor: 'background.paper',
          borderRight: '1px solid',
          borderColor: 'divider',
          px: 2,
          py: 1.5
        }}
      >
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
      </TableCell>
      <TableCell
        sx={{
          position: 'sticky',
          left: 40,
          zIndex: 1,
          bgcolor: 'background.paper',
          borderRight: '1px solid',
          borderColor: 'divider',
          px: 2,
          py: 1.5
        }}
      >
        <Typography variant='body2' fontWeight={600} fontSize='0.8125rem'>
          {sourceLabel}
        </Typography>
      </TableCell>
      <TableCell sx={{ px: 2, py: 1.5 }}>
        <Typography
          variant='body2'
          fontWeight={500}
          sx={{
            maxWidth: 280,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap'
          }}
        >
          {row.title}
        </Typography>
      </TableCell>
      <TableCell sx={{ px: 2, py: 1.5 }}>
        <Chip
          label={row.sourceNumber}
          size='small'
          variant='tonal'
          color='default'
          sx={{
            fontFamily: 'monospace',
            fontWeight: 600,
            fontSize: '0.7rem',
            height: 22,
            '& .MuiChip-label': { px: 1 }
          }}
        />
      </TableCell>
      <TableCell sx={{ px: 2, py: 1.5 }}>
        <Chip
          label={statusLabel}
          size='small'
          variant='tonal'
          color={statusColor as any}
          sx={{
            fontWeight: 600,
            fontSize: '0.75rem',
            height: 24
          }}
        />
      </TableCell>
      <TableCell sx={{ px: 2, py: 1.5 }}>
        <Typography variant='body2' sx={{ fontWeight: 600, fontSize: '0.8125rem', color: priorityColor }}>
          {priorityLabel}
        </Typography>
      </TableCell>
      <TableCell sx={{ px: 2, py: 1.5 }}>
        {row.myRole ? (
          <Chip
            label={row.myRole}
            size='small'
            variant='outlined'
            color='default'
            sx={{
              fontWeight: 500,
              fontSize: '0.7rem',
              height: 22,
              color: 'text.secondary',
              borderColor: 'divider'
            }}
          />
        ) : (
          <Typography variant='caption' color='text.disabled'>
            -
          </Typography>
        )}
      </TableCell>
      <TableCell sx={{ px: 2, py: 1.5 }}>
        <Typography variant='body2' fontSize='0.8125rem'>
          {row.assignedToUserName || '-'}
        </Typography>
      </TableCell>
      <TableCell sx={{ px: 2, py: 1.5 }}>
        <Typography variant='body2' fontSize='0.8125rem'>
          {row.assignedToDepartmentName || '-'}
        </Typography>
      </TableCell>
      <TableCell sx={{ px: 2, py: 1.5 }}>
        <Typography variant='body2' color='text.secondary' fontSize='0.8125rem'>
          {formattedCreatedDate}
        </Typography>
      </TableCell>
      <TableCell sx={{ px: 2, py: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
          <i
            className='ri-calendar-event-line'
            style={{
              fontSize: 14,
              opacity: 0.5,
              color: isOverdue ? theme.palette.error.main : 'inherit'
            }}
          />
          <Typography
            variant='body2'
            sx={{
              fontWeight: isOverdue ? 700 : 500,
              color: isOverdue ? 'error.main' : 'text.primary',
              fontSize: '0.8125rem'
            }}
          >
            {formattedDueDate}
          </Typography>
        </Box>
      </TableCell>
      <TableCell sx={{ px: 2, py: 1.5 }}>
        <Typography variant='body2' color='text.secondary' fontSize='0.8125rem'>
          {row.location || '-'}
        </Typography>
      </TableCell>
      <TableCell
        sx={{
          position: 'sticky',
          right: 0,
          zIndex: 1,
          bgcolor: 'background.paper',
          borderLeft: '1px solid',
          borderColor: 'divider',
          px: 1,
          py: 1.5,
          width: 48
        }}
      >
        <Tooltip title={isAr ? 'عرض التفاصيل' : 'View details'}>
          <IconButton
            size='small'
            onClick={e => { e.stopPropagation(); setPreviewOpen(true) }}
            sx={{ color: 'primary.main' }}
          >
            <i className='ri-eye-line' style={{ fontSize: 16 }} />
          </IconButton>
        </Tooltip>
      </TableCell>
    </TableRow>

    <TaskPreviewDialog open={previewOpen} onClose={() => setPreviewOpen(false)} row={row} isAr={isAr} />
    </>
  )
}

export default AdminTaskTableRow