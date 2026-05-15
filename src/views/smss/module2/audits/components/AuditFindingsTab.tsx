'use client'

import React, { useMemo } from 'react'
import { useParams } from 'next/navigation'
import { Box, Typography, Chip, alpha, useTheme } from '@mui/material'
import { createColumnHelper } from '@tanstack/react-table'
import { AlertTriangle, CheckCircle2, Clock, Eye, Settings2 } from 'lucide-react'
import SharedTable from '@/components/table/SharedTable'
import type { AuditFinding } from '@/services/operations-safety-services/audits/types'
import { useAuditDetail } from '../AuditDetailContext'
import FindingWorkflowDialog from './FindingWorkflowDialog'
import { useState } from 'react'
import { IconButton, Tooltip } from '@mui/material'

const AuditFindingsTab = () => {
  const theme = useTheme()
  const { lang } = useParams()
  const isAr = lang === 'ar'
  const { findings, loading } = useAuditDetail()

  const [selectedFinding, setSelectedFinding] = useState<AuditFinding | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const handleOpenDialog = (finding: AuditFinding) => {
    setSelectedFinding(finding)
    setIsDialogOpen(true)
  }

  const handleCloseDialog = () => {
    setIsDialogOpen(false)
    setSelectedFinding(null)
  }

  const columnHelper = createColumnHelper<AuditFinding>()

  const getStatusIcon = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'open':
        return <AlertTriangle size={14} />
      case 'closed':
        return <CheckCircle2 size={14} />
      case 'in-progress':
        return <Clock size={14} />
      default:
        return null
    }
  }

  const columns = useMemo(
    () => [
      columnHelper.accessor('finding', {
        header: isAr ? 'المخالفة' : 'Finding',
        cell: info => (
          <Box>
            <Typography variant='body2' fontWeight={600} color='text.primary'>
              {isAr ? info.row.original.findingAr || info.getValue() : info.getValue()}
            </Typography>
            {info.row.original.recommendation && (
              <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mt: 0.5 }}>
                {(isAr ? info.row.original.recommendationAr : info.row.original.recommendation) || ''}
              </Typography>
            )}
          </Box>
        )
      }),
      columnHelper.accessor('assignedToUserName', {
        header: isAr ? 'المسؤول' : 'Assignee',
        cell: info => (
          <Box>
            <Typography variant='body2' fontWeight={500}>
              {info.getValue() || (isAr ? 'غير معين' : 'Unassigned')}
            </Typography>
            <Typography variant='caption' color='text.secondary'>
              {info.row.original.assignedToDepartmentName || ''}
            </Typography>
          </Box>
        )
      }),
      columnHelper.accessor('dueDate', {
        header: isAr ? 'تاريخ الاستحقاق' : 'Due Date',
        cell: info => info.getValue() ? new Date(info.getValue()!).toLocaleDateString(isAr ? 'ar-EG' : 'en-US') : '—'
      }),
      columnHelper.accessor('statusName', {
        header: isAr ? 'الحالة' : 'Status',
        cell: info => (
          <Chip
            label={info.getValue()}
            size='small'
            variant='outlined'
            icon={getStatusIcon(info.row.original.status)}
            sx={{
              bgcolor: alpha(info.row.original.statusColor || theme.palette.grey[500], 0.1),
              color: info.row.original.statusColor || theme.palette.grey[700],
              borderColor: alpha(info.row.original.statusColor || theme.palette.grey[500], 0.2),
              fontWeight: 600,
              '& .MuiChip-icon': { color: 'inherit' }
            }}
          />
        )
      }),
      columnHelper.display({
        id: 'actions',
        header: isAr ? 'الإجراءات' : 'Actions',
        cell: info => (
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Tooltip title={isAr ? 'إدارة سير العمل' : 'Manage Workflow'}>
              <IconButton 
                size='small' 
                color='primary' 
                onClick={() => handleOpenDialog(info.row.original)}
                sx={{ bgcolor: alpha(theme.palette.primary.main, 0.05) }}
              >
                <Settings2 size={18} />
              </IconButton>
            </Tooltip>
          </Box>
        )
      })
    ],
    [isAr, theme.palette]
  )

  return (
    <Box>
      <Box sx={{ mb: 4, display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          width: 40, 
          height: 40, 
          borderRadius: '10px',
          bgcolor: alpha(theme.palette.warning.main, 0.1),
          color: 'warning.main'
        }}>
          <AlertTriangle size={20} />
        </Box>
        <Box>
          <Typography variant='h6' fontWeight={700}>
            {isAr ? 'المخالفات المسجلة' : 'Recorded Findings'}
          </Typography>
          <Typography variant='caption' color='text.secondary'>
            {isAr ? `إجمالي المخالفات: ${findings.length}` : `Total findings: ${findings.length}`}
          </Typography>
        </Box>
      </Box>

      <SharedTable
        data={findings}
        columns={columns}
        loading={loading}
        enablePagination={false}
      />

      <FindingWorkflowDialog 
        open={isDialogOpen} 
        onClose={handleCloseDialog} 
        finding={selectedFinding} 
      />
    </Box>
  )
}

export default AuditFindingsTab
