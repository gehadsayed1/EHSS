'use client'

import { useState } from 'react'

import { Box, Typography, Card, alpha, useTheme } from '@mui/material'
import { ListChecks } from 'lucide-react'

import { useAuditTranslations } from '@/hooks/useAuditTranslations'
import ExportButton from '@/components/shared/ExportButton'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { findingExportColumns } from '@/utils/exportColumns'
import { getRuntimeAuditFindingsPaged } from '@/services/operations-safety-services/audits'
import { useAuditFindings } from '@/hooks/useAuditFindings'
import type { AuditFinding } from '@/services/operations-safety-services/audits/types'
import FindingsFilters from './FindingsFilters'
import FindingsTable from './FindingsTable'
import FindingWorkflowDialog from '../components/FindingWorkflowDialog'

const FindingsPageView = () => {
  const theme = useTheme()
  const t = useAuditTranslations()
  const isAr = theme.direction === 'rtl'

  const { data, loading, meta, updateParams, refetch } = useAuditFindings()

  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [assigneeId, setAssigneeId] = useState('')

  const [selectedFinding, setSelectedFinding] = useState<AuditFinding | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogSubMode, setDialogSubMode] = useState<'approve' | 'reject' | undefined>()
  const [dialogTab, setDialogTab] = useState<'details' | 'completion' | 'approval'>('details')

  const handleSearchChange = (val: string) => {
    setSearchTerm(val)
    updateParams({ SearchTerm: val || undefined, Page: 1 })
  }

  const handleStatusChange = (val: string) => {
    setStatusFilter(val)
    updateParams({ status: val || undefined, Page: 1 })
  }

  const handleAssigneeChange = (val: string) => {
    setAssigneeId(val)
    updateParams({ assigneeId: val || undefined, Page: 1 })
  }

  const handleClearFilters = () => {
    setSearchTerm('')
    setStatusFilter('')
    setAssigneeId('')
    updateParams({ SearchTerm: undefined, status: undefined, assigneeId: undefined, Page: 1 })
  }

  const handlePageChange = (page: number) => {
    updateParams({ Page: page + 1 })
  }

  const handlePageSizeChange = (size: number) => {
    updateParams({ PageSize: size, Page: 1 })
  }

  const handleAction = (finding: AuditFinding) => {
    setSelectedFinding(finding)

    // Auto-determine tab based on status if clicking "Perform"
    // 1: Open -> Completion tab
    // 3: Completed -> Approval tab
    // Default to details
    const s = String(finding.status)

    if (s === '1' || s === '2' || s === '5') {
       setDialogTab('completion')
       setDialogSubMode(undefined)
    } else if (s === '3') {
       setDialogTab('approval')
       setDialogSubMode('approve') // default to approve submode for the dialog
    } else {
       setDialogTab('details')
       setDialogSubMode(undefined)
    }

    setDialogOpen(true)
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {/* Header */}
      <Box
        sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}
      >
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
            <Box
              sx={{
                width: 42,
                height: 42,
                borderRadius: '12px',
                bgcolor: alpha(theme.palette.primary.main, 0.12),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'primary.main',
                boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.12)}`
              }}
            >
              <ListChecks size={24} />
            </Box>
            <Box>
              <Typography variant='h4' fontWeight={800}>
                {t?.runtimeFindings?.centralizedTitle || (isAr ? 'ملاحظات التدقيق' : 'Audit Findings')}
              </Typography>
              <Typography variant='body2' color='text.secondary'>
                {t?.runtimeFindings?.centralizedSubtitle || (isAr ? 'إدارة وتتبع كافة الملاحظات المسجلة في عمليات التدقيق' : 'Manage and track all findings recorded during audits')}
              </Typography>
            </Box>
          </Box>
        </Box>
        <ExportButton
          fetcher={async () => {
            const resp = await getRuntimeAuditFindingsPaged({ Page: 1, PageSize: 10000 })
            return resp.items || []
          }}
          columns={findingExportColumns}
          filename='audit-findings'
          sheetName='Audit Findings'
          langValue={isAr ? 'ar' : 'en'}
          iconOnly
          permission={PERMISSIONS.EXPORT.ANY}
        />
      </Box>

      {/* Filters */}
      <FindingsFilters
        searchTerm={searchTerm}
        statusFilter={statusFilter}
        assigneeId={assigneeId}
        onSearchChange={handleSearchChange}
        onStatusChange={handleStatusChange}
        onAssigneeChange={handleAssigneeChange}
        onClearFilters={handleClearFilters}
      />

      {/* Table Section */}
      <Card sx={{ borderRadius: '16px', border: '1px solid', borderColor: 'divider', boxShadow: 'none' }}>
        <FindingsTable
          data={data}
          loading={loading}
          totalCount={meta.totalCount}
          pagination={{ pageIndex: (meta.page || 1) - 1, pageSize: meta.pageSize || 10 }}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          onAction={handleAction}
        />
      </Card>

      {/* Workflow Dialog */}
      {selectedFinding && (
        <FindingWorkflowDialog
          open={dialogOpen}
          onClose={() => {
            setDialogOpen(false)
            setSelectedFinding(null)
          }}
          finding={selectedFinding}
          initialTab={dialogTab}
          initialSubMode={dialogSubMode}
          refreshFindings={refetch}
        />
      )}
    </Box>
  )
}

export default FindingsPageView
