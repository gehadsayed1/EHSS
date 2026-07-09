'use client'

import { useState, useCallback, useRef, useEffect } from 'react'

import { useParams, useRouter } from 'next/navigation'

import { Box, Typography, Button, Alert, Snackbar } from '@mui/material'

import EvacuationFiltersPanel from '../components/EvacuationFilters'
import EvacuationTable from '../components/EvacuationTable'
import CreateEvacuationForm from '../create/CreateEvacuationForm'
import TriggerEmergencyButton from '../components/TriggerEmergencyButton'
import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

import type {
  EvacuationListItemDto,
  EvacuationListResponse,
  TeamAssignmentDto,
  EvacuationTemplateDto
} from '../types/evacuation-contracts'
import { parsePage, parsePageSize, DEFAULT_PAGE_SIZE, toUrlPage } from '@/lib/pagination'
import type { EvacuationFilters } from '../components/EvacuationFilters'
import { useEvacuationTranslations } from '@/hooks/useEvacuationTranslations'
import ExportButton from '@/components/shared/ExportButton'
import { evacuationExportColumns } from '@/utils/exportColumns'
import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'

interface UserOption {
  id: string
  fullName: string
  fullNameAr: string
  userName: string
}

interface SiteOption {
  id: string
  name: string
  nameAr: string
}
interface DepartmentOption {
  id: string
  name: string
  nameAr?: string
}

// ─── Empty state ──────────────────────────────────────────────────────────────

const EmptyState = ({
  hasFilters,
  ssrTeamAssignments,
  ssrUsers,
  ssrSites,
  ssrDepartments,
  ssrTemplates,
  t,
  onCreateSuccess
}: {
  hasFilters: boolean
  ssrTeamAssignments: TeamAssignmentDto[]
  ssrUsers: UserOption[]
  ssrSites: SiteOption[]
  ssrDepartments: DepartmentOption[]
  ssrTemplates: EvacuationTemplateDto[]
  t: ReturnType<typeof useEvacuationTranslations>
  onCreateSuccess: () => void
}) => (
  <Box sx={{ border: '2px dashed', borderColor: 'divider', borderRadius: '14px', textAlign: 'center', py: 10, px: 3 }}>
    <Box
      sx={{
        width: 64,
        height: 64,
        borderRadius: '50%',
        bgcolor: 'warning.lighter',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        mb: 2
      }}
    >
      <i className='ri-run-line' style={{ fontSize: 32, color: 'var(--mui-palette-warning-main)', opacity: 0.6 }} />
    </Box>
    <Typography variant='h6' fontWeight={600} color='text.secondary' sx={{ mb: 1 }}>
      {hasFilters ? t.list.empty.noResults : t.list.empty.noEvacuations}
    </Typography>
    <Typography variant='body2' color='text.disabled' sx={{ mb: 3, maxWidth: 340, mx: 'auto' }}>
      {hasFilters ? t.list.empty.noResultsHint : t.list.empty.noEvacuationsHint}
    </Typography>
    {!hasFilters && (
      <PermissionGate permission={PERMISSIONS.EVACUATION.CREATE}>
        <OpenDialogOnElementClick
          element={Button}
          elementProps={{
            variant: 'contained',
            color: 'warning',
            startIcon: <i className='ri-add-line' />,
            children: t.list.empty.createFirst
          }}
          dialog={CreateEvacuationForm}
          dialogProps={{
            ssrTeamAssignments,
            ssrUsers,
            ssrSites,
            ssrDepartments,
            ssrTemplates,
            onSuccess: onCreateSuccess
          }}
        />
      </PermissionGate>
    )}
  </Box>
)

// ─── Container ────────────────────────────────────────────────────────────────

type Props = {
  initialEvacuations: EvacuationListResponse | undefined
  initialTeamAssignments: TeamAssignmentDto[]
  initialUsers: UserOption[]
  initialSites?: SiteOption[]
  initialDepartments?: DepartmentOption[]
  initialTemplates?: EvacuationTemplateDto[]
}

const EvacuationsList = ({
  initialEvacuations,
  initialTeamAssignments,
  initialUsers,
  initialSites = [],
  initialDepartments = [],
  initialTemplates = []
}: Props) => {
  const router = useRouter()
  const { lang } = useParams()
  const langValue = (Array.isArray(lang) ? lang[0] : lang) || 'en'
  const t = useEvacuationTranslations()

  const data: EvacuationListItemDto[] = initialEvacuations?.items ?? []
  const totalRows = initialEvacuations?.totalCount ?? 0

  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)

  const [filters, setFilters] = useState<EvacuationFilters>({ search: '', status: '', type: '', from: '', to: '' })
  const hydrated = useRef(false)

  useEffect(() => {
    if (hydrated.current) return
    hydrated.current = true
    const p = new URLSearchParams(window.location.search)

    setFilters({
      search: p.get('search') || '',
      status: p.get('status') || '',
      type: p.get('type') || '',
      from: p.get('from') || '',
      to: p.get('to') || ''
    })
  }, [])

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
    (newFilters: EvacuationFilters, newPage: number, newPageSize: number) => {
      if (typeof window === 'undefined') return
      const p = new URLSearchParams()

      if (newFilters.search) p.set('search', newFilters.search)
      if (newFilters.status) p.set('status', newFilters.status)
      if (newFilters.type) p.set('type', newFilters.type)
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
    (newFilters: EvacuationFilters) => {
      setFilters(newFilters)
      setPage(0)
      if (debounceTimer.current) clearTimeout(debounceTimer.current)
      debounceTimer.current = setTimeout(() => syncUrl(newFilters, 0, pageSize), 400)
    },
    [pageSize, syncUrl]
  )

  const handleClearFilters = useCallback(() => {
    const empty: EvacuationFilters = { search: '', status: '', type: '', from: '', to: '' }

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
    routerRef.current.refresh()
  }, [showSnackbar, t.list.snackbar])

  const hasFilters = !!(filters.search || filters.status || filters.type || filters.from || filters.to)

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
                bgcolor: 'warning.lighter',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <i className='ri-run-line' style={{ width: 18, height: 18, color: 'var(--mui-palette-warning-main)' }} />
            </Box>
            <Typography variant='h5' fontWeight={700}>
              {t.list.title}
            </Typography>
          </Box>
          <Typography variant='body2' color='text.secondary' sx={{ ml: 6.25 }}>
            {t.list.subtitle}
          </Typography>
        </Box>

        {/* Right-side actions — single row */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'nowrap' }}>
          {/* Templates shortcut */}
          <Button
            component='a'
            href={`/${langValue}/evacuation/templates`}
            variant='outlined'
            size='small'
            startIcon={<i className='ri-file-list-3-line' style={{ fontSize: 15 }} />}
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              borderRadius: '10px',
              height: 38,
              px: 1.75,
              fontSize: '0.82rem',
              borderColor: 'divider',
              color: 'text.secondary',
              whiteSpace: 'nowrap',
              '&:hover': { borderColor: 'warning.main', color: 'warning.dark', bgcolor: 'warning.lighter' }
            }}
          >
            {t.templates.list.title}
          </Button>

          {/* Team Assignments */}
          <Button
            component='a'
            href={`/${langValue}/evacuation/team-assignments`}
            variant='outlined'
            size='small'
            startIcon={<i className='ri-team-line' style={{ fontSize: 15 }} />}
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              borderRadius: '10px',
              height: 38,
              px: 1.75,
              fontSize: '0.82rem',
              borderColor: 'divider',
              color: 'text.secondary',
              whiteSpace: 'nowrap',
              '&:hover': { borderColor: 'warning.main', color: 'warning.dark', bgcolor: 'warning.lighter' }
            }}
          >
            {t.teamAssignments.page.title}
          </Button>

          {/* Trigger Emergency */}
          <PermissionGate permission={PERMISSIONS.EVACUATION.CREATE}>
            <TriggerEmergencyButton onSuccess={handleCreateSuccess} />
          </PermissionGate>

          <ExportButton
            fetcher={async () => {
              const resp = await axiosInstance.get(ENDPOINT_PATHS.evacuation.list, { params: { Page: 1, PageSize: 10000 } })
              return (resp.data as EvacuationListResponse).items || []
            }}
            columns={evacuationExportColumns}
            filename='evacuations'
            sheetName='Evacuations'
            langValue={langValue}
            permission={PERMISSIONS.EXPORT.ANY}
          />
          {/* Add Evacuation */}
          <PermissionGate permission={PERMISSIONS.EVACUATION.CREATE}>
            <OpenDialogOnElementClick
              element={Button}
              elementProps={{
                variant: 'contained',
                color: 'warning',
                size: 'small',
                startIcon: <i className='ri-add-line' style={{ fontSize: 15 }} />,
                sx: {
                  textTransform: 'none',
                  fontWeight: 700,
                  borderRadius: '10px',
                  height: 38,
                  px: 1.75,
                  fontSize: '0.82rem',
                  whiteSpace: 'nowrap'
                },
                children: t.list.newEvacuation
              }}
              dialog={CreateEvacuationForm}
              dialogProps={{
                ssrTeamAssignments: initialTeamAssignments,
                ssrUsers: initialUsers,
                ssrSites: initialSites,
                ssrDepartments: initialDepartments,
                ssrTemplates: initialTemplates,
                onSuccess: handleCreateSuccess
              }}
            />
          </PermissionGate>
        </Box>
      </Box>

      {/* Filters */}
      <EvacuationFiltersPanel
        filters={filters}
        onFiltersChange={handleFiltersChange}
        onClearFilters={handleClearFilters}
      />

      {/* Table / Empty */}
      {data.length === 0 ? (
        <EmptyState
          hasFilters={hasFilters}
          ssrTeamAssignments={initialTeamAssignments}
          ssrUsers={initialUsers}
          ssrSites={initialSites}
          ssrDepartments={initialDepartments}
          ssrTemplates={initialTemplates}
          t={t}
          onCreateSuccess={handleCreateSuccess}
        />
      ) : (
        <EvacuationTable
          data={data}
          loading={false}
          error={null}
          pagination={{ pageIndex: page, pageSize }}
          totalCount={totalRows}
          langValue={langValue}
          ssrTeamAssignments={initialTeamAssignments}
          ssrUsers={initialUsers}
          ssrSites={initialSites}
          ssrDepartments={initialDepartments}
          onEditSuccess={handleCreateSuccess}
          onDeleteSuccess={handleCreateSuccess}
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

export default EvacuationsList
