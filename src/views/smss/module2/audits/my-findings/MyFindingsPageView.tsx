'use client'

import { useState } from 'react'

import { Box, Typography, Card, alpha, useTheme, Button } from '@mui/material'
import { useParams } from 'next/navigation'
import { ListChecks } from 'lucide-react'

import { useAuditTranslations } from '@/hooks/useAuditTranslations'
import { useMyFindings } from '@/hooks/useMyFindings'
import type { AuditFinding } from '@/services/operations-safety-services/audits/types'
import ExportButton from '@/components/shared/ExportButton'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { myFindingExportColumns } from '@/utils/exportColumns'
import { getMyAuditFindingsPaged } from '@/services/operations-safety-services/audits'
import MyFindingsFilters from './MyFindingsFilters'
import MyFindingsTable from './MyFindingsTable'
import MyFindingActionDrawer from './MyFindingActionDrawer'

const MyFindingsPageView = () => {
  const { lang } = useParams()
  const langValue = (Array.isArray(lang) ? lang[0] : lang) || 'en'
  const theme = useTheme()
  const t = useAuditTranslations()
  const { data, loading, meta, updateParams, refetch } = useMyFindings()

  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [showFilters, setShowFilters] = useState(true)
  const [selectedFinding, setSelectedFinding] = useState<AuditFinding | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)

  const handleSearchChange = (val: string) => {
    setSearchTerm(val)
    updateParams({ SearchTerm: val || undefined, Page: 1 })
  }

  const handleStatusChange = (val: string) => {
    setStatusFilter(val)
    updateParams({ status: val || undefined, Page: 1 })
  }

  const handleClearFilters = () => {
    setSearchTerm('')
    setStatusFilter('')
    updateParams({ SearchTerm: undefined, status: undefined, Page: 1 })
  }

  const handlePageChange = (page: number) => {
    updateParams({ Page: page + 1 })
  }

  const handlePageSizeChange = (size: number) => {
    updateParams({ PageSize: size, Page: 1 })
  }

  const handleAction = (finding: AuditFinding) => {
    setSelectedFinding(finding)
    setDrawerOpen(true)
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
                bgcolor: 'primary.lighter',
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
                {t?.navigation?.module2_services?.['my-audit-findings'] || t?.table?.title || 'My Findings'}
              </Typography>
              <Typography variant='body2' color='text.secondary'>
                {t?.corrector?.description || 'Manage and complete findings assigned to you or your department'}
              </Typography>
            </Box>
          </Box>
        </Box>

        <ExportButton
          fetcher={async () => {
            const resp = await getMyAuditFindingsPaged({ Page: 1, PageSize: 10000 })
            return resp.items || []
          }}
          columns={myFindingExportColumns}
          filename='my-audit-findings'
          sheetName='My Findings'
          langValue={langValue}
          iconOnly
          permission={PERMISSIONS.EXPORT.ANY}
        />
        <Button
          variant='outlined'
          color='primary'
          startIcon={<i className={showFilters ? 'ri-filter-off-line' : 'ri-filter-3-line'} />}
          onClick={() => setShowFilters(!showFilters)}
          sx={{ borderRadius: '10px' }}
        >
          {showFilters ? t?.common?.hideFilters || 'Hide Filters' : t?.common?.showFilters || 'Show Filters'}
        </Button>
      </Box>

      {/* Filters */}
      <MyFindingsFilters
        showFilters={showFilters}
        searchTerm={searchTerm}
        statusFilter={statusFilter}
        onSearchChange={handleSearchChange}
        onStatusChange={handleStatusChange}
        onClearFilters={handleClearFilters}
      />

      {/* Table Section */}
      <Card sx={{ borderRadius: '16px', border: '1px solid', borderColor: 'divider', boxShadow: 'none' }}>
        <MyFindingsTable
          data={data}
          loading={loading}
          totalCount={meta.totalCount}
          pagination={{ pageIndex: meta.page - 1, pageSize: meta.pageSize }}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          onAction={handleAction}
        />
      </Card>

      {/* Action Drawer */}
      <MyFindingActionDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        finding={selectedFinding}
        onSuccess={refetch}
      />
    </Box>
  )
}

export default MyFindingsPageView
