'use client'

import { useState, useCallback, useRef } from 'react'

import { useParams, useRouter } from 'next/navigation'

import { Box, Typography, Button, Alert, Snackbar, Tooltip } from '@mui/material'
import { Leaf } from 'lucide-react'

import CaseTableFilters from '../components/CaseTableFilters'
import CaseTable from '../components/CaseTable'
import CreateCaseForm from '../create/CreateCaseForm'
import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'

import type {
  CaseListItemDTO,
  CaseListResponse,
  EnvironmentalTemplateListItemDTO
} from '@/services/operations-safety-services/environmental'
import { parsePage, parsePageSize, DEFAULT_PAGE_SIZE, toUrlPage } from '@/lib/pagination'
import type { CaseFilters } from '../components/CaseTableFilters'
import { useEnvironmentalTranslations } from '@/hooks/useEnvironmentalTranslations'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import ExportButton from '@/components/shared/ExportButton'
import { caseExportColumns } from '@/utils/exportColumns'
import { getCases } from '@/services/operations-safety-services/environmental'

// ─── Empty state ──────────────────────────────────────────────────────────────

const EmptyState = ({
  hasFilters,
  ssrTemplates,
  t,
  onCreateSuccess
}: {
  hasFilters: boolean
  ssrTemplates: EnvironmentalTemplateListItemDTO[]
  t: ReturnType<typeof useEnvironmentalTranslations>
  onCreateSuccess: () => void
}) => (
  <Box sx={{ border: '2px dashed', borderColor: 'divider', borderRadius: '14px', textAlign: 'center', py: 10, px: 3 }}>
    <Box
      sx={{
        width: 64,
        height: 64,
        borderRadius: '50%',
        bgcolor: 'success.lighter',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        mb: 2
      }}
    >
      <i className='ri-leaf-line' style={{ fontSize: 32, color: 'var(--mui-palette-success-main)', opacity: 0.6 }} />
    </Box>
    <Typography variant='h6' fontWeight={600} color='text.secondary' sx={{ mb: 1 }}>
      {hasFilters ? t.list.empty.noResults : t.list.empty.noCases}
    </Typography>
    <Typography variant='body2' color='text.disabled' sx={{ mb: 3, maxWidth: 340, mx: 'auto' }}>
      {hasFilters ? t.list.empty.noResultsHint : t.list.empty.noCasesHint}
    </Typography>
    {!hasFilters && (
      <PermissionGate permission={PERMISSIONS.ENVIRONMENTAL.CREATE}>
        <OpenDialogOnElementClick
          element={Button}
          elementProps={{
            variant: 'contained',
            color: 'success',
            startIcon: <i className='ri-add-line' />,
            children: t.list.empty.createFirst
          }}
          dialog={CreateCaseForm}
          dialogProps={{ ssrTemplates, onSuccess: onCreateSuccess }}
        />
      </PermissionGate>
    )}
  </Box>
)

// ─── Container ────────────────────────────────────────────────────────────────

type Props = {
  initialCases: CaseListResponse | undefined
  initialTemplates: EnvironmentalTemplateListItemDTO[]
}

const EnvironmentalCasesList = ({ initialCases, initialTemplates }: Props) => {
  const router = useRouter()
  const { lang } = useParams()
  const langValue = (Array.isArray(lang) ? lang[0] : lang) || 'en'
  const t = useEnvironmentalTranslations()

  const data: CaseListItemDTO[] = initialCases?.items ?? []
  const totalRows = initialCases?.totalCount ?? 0

  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)

  const [filters, setFilters] = useState<CaseFilters>(() => {
    if (typeof window === 'undefined') return { searchTerm: '', status: '', caseTypeId: '', from: '', to: '' }
    const p = new URLSearchParams(window.location.search)

    
return {
      searchTerm: p.get('SearchTerm') || '',
      status: p.get('status') || '',
      caseTypeId: p.get('caseTypeId') || '',
      from: p.get('from') || '',
      to: p.get('to') || ''
    }
  })

  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const debounceTimer = useRef<NodeJS.Timeout | null>(null)

  // Keep a stable ref to router so syncUrl never needs to re-create itself
  const routerRef = useRef(router)

  routerRef.current = router

  const showSnackbar = useCallback(
    (message: string, severity: 'success' | 'error') => setSnackbar({ open: true, message, severity }),
    []
  )

  const syncUrl = useCallback(
    (newFilters: CaseFilters, newPage: number, newPageSize: number) => {
      if (typeof window === 'undefined') return
      const p = new URLSearchParams()

      if (newFilters.searchTerm) p.set('SearchTerm', newFilters.searchTerm)
      if (newFilters.status) p.set('status', newFilters.status)
      if (newFilters.caseTypeId) p.set('caseTypeId', newFilters.caseTypeId)
      if (newFilters.from) p.set('from', newFilters.from)
      if (newFilters.to) p.set('to', newFilters.to)
      if (newPage > 0) p.set('page', String(toUrlPage(newPage)))
      if (newPageSize !== DEFAULT_PAGE_SIZE) p.set('pageSize', String(newPageSize))
      const newUrl = `?${p.toString()}`

      if (newUrl !== window.location.search) routerRef.current.replace(newUrl, { scroll: false })
    },
    [] // stable — reads router via ref, no deps needed
  )

  const handleFiltersChange = useCallback(
    (newFilters: CaseFilters) => {
      setFilters(newFilters)
      setPage(0)
      if (debounceTimer.current) clearTimeout(debounceTimer.current)
      debounceTimer.current = setTimeout(() => syncUrl(newFilters, 0, pageSize), 400)
    },
    [pageSize, syncUrl]
  )

  const handleClearFilters = useCallback(() => {
    const empty: CaseFilters = { searchTerm: '', status: '', caseTypeId: '', from: '', to: '' }

    setFilters(empty)
    setPage(0)
    syncUrl(empty, 0, pageSize)
  }, [pageSize, syncUrl])

  const handlePageChange = useCallback(
    (newPage: number) => {
      setPage(newPage)
      syncUrl(filters, newPage, pageSize)
    },
    [filters, pageSize, syncUrl]
  )

  const handlePageSizeChange = useCallback(
    (newSize: number) => {
      setPageSize(newSize)
      setPage(0)
      syncUrl(filters, 0, newSize)
    },
    [filters, syncUrl]
  )

  const handleCreateSuccess = useCallback(() => {
    showSnackbar(t.list.snackbar.createSuccess, 'success')

    // Trigger SSR re-run to pick up the newly created case
    routerRef.current.refresh()
  }, [showSnackbar, t.list.snackbar])

  const hasFilters = !!(filters.searchTerm || filters.status || filters.caseTypeId || filters.from || filters.to)

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Page header */}
      <Box
        sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}
      >
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 0.5 }}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: '10px',
                bgcolor: 'success.lighter',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <Leaf style={{ width: 18, height: 18, color: 'var(--mui-palette-success-main)' }} />
            </Box>
            <Typography variant='h5' fontWeight={700}>
              {t.list.title}
            </Typography>
          </Box>
          <Typography variant='body2' color='text.secondary' sx={{ ml: 6.25 }}>
            {t.list.subtitle}
          </Typography>
        </Box>

        {/* Right-side actions: admin shortcuts + create */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
          {/* Admin shortcut buttons */}
          <Tooltip title={t.templates?.page?.title ?? 'Case Templates'}>
            <Button
              component='a'
              href={`/${langValue}/environmental/templates`}
              variant='outlined'
              color='inherit'
              size='small'
              startIcon={<i className='ri-file-list-3-line' />}
              sx={{
                textTransform: 'none',
                fontWeight: 600,
                borderRadius: '10px',
                height: 36,
                px: 2,
                borderColor: 'divider',
                color: 'text.secondary',
                '&:hover': { borderColor: 'success.main', color: 'success.main', bgcolor: 'success.lighter' }
              }}
            >
              {t.templates?.page?.title ?? 'Templates'}
            </Button>
          </Tooltip>

          <Tooltip title={t.caseTypes?.page?.title ?? 'Case Types'}>
            <Button
              component='a'
              href={`/${langValue}/environmental/case-types`}
              variant='outlined'
              color='inherit'
              size='small'
              startIcon={<i className='ri-price-tag-3-line' />}
              sx={{
                textTransform: 'none',
                fontWeight: 600,
                borderRadius: '10px',
                height: 36,
                px: 2,
                borderColor: 'divider',
                color: 'text.secondary',
                '&:hover': { borderColor: 'success.main', color: 'success.main', bgcolor: 'success.lighter' }
              }}
            >
              {t.caseTypes?.page?.title ?? 'Case Types'}
            </Button>
          </Tooltip>

          <ExportButton
            fetcher={async () => {
              const response = await getCases({ Page: 1, PageSize: 10000 })
              return response.items || []
            }}
            columns={caseExportColumns}
            filename='environmental-cases'
            sheetName='Environmental Cases'
            langValue={langValue}
            permission={PERMISSIONS.EXPORT.ANY}
          />
          {/* Create case */}
          <PermissionGate permission={PERMISSIONS.ENVIRONMENTAL.CREATE}>
            <OpenDialogOnElementClick
              element={Button}
              elementProps={{
                variant: 'contained',
                color: 'success',
                startIcon: <i className='ri-add-line' />,
                sx: { textTransform: 'none', fontWeight: 600, borderRadius: '10px', height: 40, px: 2.5 },
                children: t.list.newCase
              }}
              dialog={CreateCaseForm}
              dialogProps={{ ssrTemplates: initialTemplates, onSuccess: handleCreateSuccess }}
            />
          </PermissionGate>
        </Box>
      </Box>

      {/* Filters */}
      <CaseTableFilters
        filters={filters}
        templates={initialTemplates}
        langValue={langValue}
        onFiltersChange={handleFiltersChange}
        onClearFilters={handleClearFilters}
      />

      {/* Table / Empty */}
      {data.length === 0 ? (
        <EmptyState
          hasFilters={hasFilters}
          ssrTemplates={initialTemplates}
          t={t}
          onCreateSuccess={handleCreateSuccess}
        />
      ) : (
        <CaseTable
          data={data}
          loading={false}
          error={null}
          pagination={{ pageIndex: page, pageSize }}
          totalCount={totalRows}
          langValue={langValue}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
        />
      )}

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar(s => ({ ...s, open: false }))}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default EnvironmentalCasesList
