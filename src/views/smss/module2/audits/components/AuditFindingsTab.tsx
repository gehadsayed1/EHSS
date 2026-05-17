'use client'

import React, { useCallback, useMemo, useState } from 'react'

import { useParams } from 'next/navigation'

import { Box, Typography, Chip, alpha, useTheme, IconButton, Tooltip, Button, Alert } from '@mui/material'
import { createColumnHelper, getCoreRowModel, useReactTable } from '@tanstack/react-table'
import { AlertTriangle, CheckCircle2, Clock, Settings2, Plus, Paperclip, ListChecks, Check, Ban } from 'lucide-react'

import SharedTable from '@/components/table/SharedTable'
import type { AuditFinding } from '@/services/operations-safety-services/audits/types'
import { createAuditFinding } from '@/services/operations-safety-services/audits'
import { useAuditTranslations } from '@/hooks/useAuditTranslations'
import { useDictionary } from '@/contexts/DictionaryContext'
import { useAuditDetail } from '../AuditDetailContext'
import { normalizeAuditStatusKey } from '../utils/auditStatus'
import { getApiErrorMessage } from '../utils/getApiErrorMessage'
import { useToast } from '../../useToast'
import FindingWorkflowDialog from './FindingWorkflowDialog'
import AddAuditFindingDialog from './AddAuditFindingDialog'

const AuditFindingsTab = () => {
  const theme = useTheme()
  const { lang } = useParams()
  const isAr = lang === 'ar'
  const { audit, findings, templateFindings, loading, refreshFindings } = useAuditDetail()
  const t = useAuditTranslations()
  const dictionary = useDictionary()
  const rf = (t as { runtimeFindings?: Record<string, unknown> })?.runtimeFindings || {}
  const addT = (rf as { add?: Record<string, string> }).add || {}
  const wf = (rf as { workflow?: Record<string, string> }).workflow || {}
  const { showToast, ToastElement } = useToast()

  const [selectedFinding, setSelectedFinding] = useState<AuditFinding | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [materializing, setMaterializing] = useState(false)
  const [selectedTab, setSelectedTab] = useState('details')

  const auditStatus = audit ? normalizeAuditStatusKey(audit.status, audit.statusName) : ''
  const isAuditOpen = auditStatus === 'open'
  const isAuditClosed = auditStatus === 'closed'
  const isAuditActionsDisabled = isAuditOpen || isAuditClosed

  const handleCloseDialog = () => {
    setIsDialogOpen(false)
    setSelectedFinding(null)
  }

  const materializeSnapshot = useCallback(
    async (finding: AuditFinding): Promise<AuditFinding | null> => {
      if (!finding.isTemplateSnapshot || !audit) return finding

      setMaterializing(true)

      try {
        const created = await createAuditFinding({
          auditId: audit.id,
          findingId: finding.findingId,
          finding: finding.finding,
          findingAr: finding.findingAr,
          recommendation: finding.recommendation,
          recommendationAr: finding.recommendationAr,
          dueDate: finding.dueDate
        })

        await refreshFindings()

        return created
      } catch (err) {
        showToast(
          getApiErrorMessage(err, wf.materializeError || (isAr ? 'فشل تفعيل الملاحظة' : 'Failed to activate finding')),
          'error'
        )

        return null
      } finally {
        setMaterializing(false)
      }
    },
    [audit, refreshFindings, showToast, wf.materializeError, isAr]
  )

  const handleOpenDialog = useCallback(
    async (finding: AuditFinding, tab: string = 'details') => {
      setSelectedTab(tab)

      if (finding.isTemplateSnapshot) {
        const runtime = await materializeSnapshot(finding)

        if (!runtime) return
        setSelectedFinding(runtime)
      } else {
        setSelectedFinding(finding)
      }

      setIsDialogOpen(true)
    },
    [materializeSnapshot]
  )

  const columnHelper = createColumnHelper<AuditFinding>()

  const isValidCssColor = (color: string | null | undefined): color is string => {
    if (!color) return false

    return /^(#[0-9a-fA-F]{3,8}|rgb[a]?\(|hsl[a]?\(|color\()/.test(color.trim())
  }

  const getStatusIcon = (status: string | number | undefined, statusName?: string) => {
    switch (normalizeAuditStatusKey(status, statusName)) {
      case 'open':
        return <AlertTriangle size={14} />
      case 'closed':
      case 'completed':
      case 'signed':
        return <CheckCircle2 size={14} />
      case 'in progress':
        return <Clock size={14} />
      default:
        return undefined
    }
  }

  const columns = useMemo(
    () => [
      columnHelper.accessor('finding', {
        header: (rf.columnFinding as string) || (isAr ? 'المخالفة' : 'Finding'),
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
            {info.row.original.isTemplateSnapshot && (
              <Chip
                size='small'
                label={(rf.columnSourceTemplate as string) || (isAr ? 'من القالب' : 'Template')}
                sx={{ mt: 1, height: 22, fontSize: '0.65rem' }}
                color='info'
                variant='outlined'
              />
            )}
          </Box>
        )
      }),
      columnHelper.accessor('assignedToUserName', {
        header: (rf.columnAssignee as string) || (isAr ? 'المسؤول' : 'Assignee'),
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
        header: (rf.columnDueDate as string) || (isAr ? 'تاريخ الاستحقاق' : 'Due Date'),
        cell: info => (info.getValue() ? new Date(info.getValue()!).toLocaleDateString(isAr ? 'ar-EG' : 'en-US') : '—')
      }),
      columnHelper.display({
        id: 'attachments',
        header: (rf.columnAttachments as string) || (isAr ? 'مرفقات' : 'Attachments'),
        cell: info =>
          info.row.original.attachmentUrl ? (
            <Tooltip title={info.row.original.attachmentUrl}>
              <Paperclip size={16} />
            </Tooltip>
          ) : (
            '—'
          )
      }),
      columnHelper.accessor('statusName', {
        header: (rf.columnStatus as string) || (isAr ? 'الحالة' : 'Status'),
        cell: info => {
          const label = isAr ? info.row.original.statusNameAr || info.getValue() : info.getValue()

          return (
            <Chip
              label={label}
              size='small'
              variant='outlined'
              icon={getStatusIcon(info.row.original.status, info.row.original.statusName)}
              sx={{
                bgcolor: alpha(
                  isValidCssColor(info.row.original.statusColor)
                    ? info.row.original.statusColor
                    : theme.palette.grey[500],
                  0.1
                ),
                color: isValidCssColor(info.row.original.statusColor)
                  ? info.row.original.statusColor
                  : theme.palette.grey[700],
                borderColor: alpha(
                  isValidCssColor(info.row.original.statusColor)
                    ? info.row.original.statusColor
                    : theme.palette.grey[500],
                  0.2
                ),
                fontWeight: 600,
                '& .MuiChip-icon': { color: 'inherit' }
              }}
            />
          )
        }
      }),
      columnHelper.display({
        id: 'actions',
        header: isAr ? 'الإجراءات' : 'Actions',
        cell: info => (
          <Box sx={{ display: 'flex', gap: 1 }}>
            {!isAuditActionsDisabled && (
              <>
                <Tooltip title={isAr ? 'اعتماد' : 'Approve'}>
                  <IconButton
                    size='small'
                    color='info'
                    disabled={materializing}
                    onClick={() => handleOpenDialog(info.row.original, 'approval')}
                    sx={{ bgcolor: alpha(theme.palette.info.main, 0.05) }}
                  >
                    <CheckCircle2 size={18} />
                  </IconButton>
                </Tooltip>

                <Tooltip title={isAr ? 'رفض' : 'Reject'}>
                  <IconButton
                    size='small'
                    color='error'
                    disabled={materializing}
                    onClick={() => handleOpenDialog(info.row.original, 'approval')}
                    sx={{ bgcolor: alpha(theme.palette.error.main, 0.05) }}
                  >
                    <Ban size={18} />
                  </IconButton>
                </Tooltip>

                <Tooltip title={isAr ? 'إكمال' : 'Complete'}>
                  <IconButton
                    size='small'
                    color='success'
                    disabled={materializing}
                    onClick={() => handleOpenDialog(info.row.original, 'completion')}
                    sx={{ bgcolor: alpha(theme.palette.success.main, 0.05) }}
                  >
                    <Check size={18} />
                  </IconButton>
                </Tooltip>
              </>
            )}

            <Tooltip title={wf.manage || (isAr ? 'إدارة' : 'Manage')}>
              <IconButton
                size='small'
                color='primary'
                disabled={materializing}
                onClick={() => handleOpenDialog(info.row.original, 'details')}
                sx={{ bgcolor: alpha(theme.palette.primary.main, 0.05) }}
              >
                <Settings2 size={18} />
              </IconButton>
            </Tooltip>
          </Box>
        )
      })
    ],
    [isAr, theme.palette, rf, wf, handleOpenDialog, materializing, isAuditActionsDisabled]
  )

  const table = useReactTable({
    data: findings || [],
    columns,
    filterFns: {
      fuzzy: () => false
    },
    getCoreRowModel: getCoreRowModel()
  })

  return (
    <Box>
      {ToastElement}

      <Alert severity='info' icon={<ListChecks size={18} />} sx={{ mb: 3, borderRadius: '12px' }}>
        {(rf.checklistHint as string) ||
          (isAr
            ? 'مسار التنفيذ: بند قائمة التحقق ← نتيجة (نجاح/فشل/ملاحظة) ← إنشاء ملاحظة ← إسناد إجراء تصحيحي ← إكمال ← اعتماد/رفض'
            : 'Execution flow: Checklist item → Pass/Fail/Observation → Finding → Corrective action → Completion → Approve/Reject')}
      </Alert>

      <Box
        sx={{ mb: 4, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 40,
              height: 40,
              borderRadius: '10px',
              bgcolor: alpha(theme.palette.warning.main, 0.1),
              color: 'warning.main'
            }}
          >
            <AlertTriangle size={20} />
          </Box>
          <Box>
            <Typography variant='h6' fontWeight={700}>
              {(rf.recordedTitle as string) || (isAr ? 'ملاحظات التدقيق المسجّلة' : 'Recorded Audit Findings')}
            </Typography>
            <Typography variant='caption' color='text.secondary'>
              {isAr
                ? `${rf.total || 'إجمالي ملاحظات التنفيذ'}: ${findings.length}`
                : `${rf.total || 'Total runtime findings'}: ${findings.length}`}
            </Typography>
          </Box>
        </Box>

        <Button
          variant='contained'
          startIcon={<Plus size={18} />}
          onClick={() => setIsAddOpen(true)}
          disabled={isAuditActionsDisabled}
          sx={{ borderRadius: '8px' }}
        >
          {addT.button || (isAr ? 'إضافة ملاحظة' : 'Add Finding')}
        </Button>
      </Box>

      <SharedTable
        table={table}
        loading={loading}
        columnsCount={columns.length}
        emptyMessage={
          (t as { common?: { noResults?: string } })?.common?.noResults ||
          (isAr ? 'لا توجد ملاحظات مسجّلة' : 'No recorded findings')
        }
        loadingMessage={(dictionary['shared'] as { Loading?: string } | undefined)?.Loading || 'Loading...'}
      />

      <AddAuditFindingDialog
        open={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        auditId={audit?.id || ''}
        templateFindings={templateFindings}
        onCreated={refreshFindings}
      />

      <FindingWorkflowDialog
        open={isDialogOpen}
        onClose={handleCloseDialog}
        finding={selectedFinding}
        initialTab={selectedTab}
      />
    </Box>
  )
}

export default AuditFindingsTab
