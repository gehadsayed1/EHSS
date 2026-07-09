'use client'

/**
 * InspectionsListTable — pure UI interaction layer.
 *
 * Server owns ALL data state:
 *   - initialData from SSR
 *   - inspectors from SSR
 *   - URL controls all filtering
 *
 * Client owns ONLY UI interactions:
 *   - render data from props
 *   - handle UI events
 *   - update URL for filter changes
 *   - call server actions for mutations
 *
 * NO client-side data fetching allowed.
 */

import { useState, useRef, useCallback, useEffect } from 'react'

import { useParams, useRouter } from 'next/navigation'

// MUI Imports
import {
  Typography,
  Card,
  Button,
  Box,
  Divider,
  IconButton,
  Tooltip,
  CircularProgress,
  Alert,
  Snackbar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions
} from '@mui/material'
import type { ButtonProps, TextFieldProps } from '@mui/material'

// Icon Imports
import { InspectionPanel } from 'lucide-react'

// Type Imports
import type { ThemeColor } from '@core/types'
import type { InspectionListItemDTO, InspectionListResponse, InspectionDataType, UserType, InspectionTemplateType, DepartmentType } from '@/services/operations-safety-services/inspections'
import type { Department } from '@/server/queries/lookupQueries'
import { getInspectionById, getInspectionTemplates, getInspections, getDepartments } from '@/services/operations-safety-services/inspections'

// Component Imports
import DeleteConfirmDialog from '@/components/dialogs/DeleteConfirmDialog'
import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'
import { useDictionary } from '@/contexts/DictionaryContext'
import { useInspectionTranslations } from '@/hooks/useInspectionTranslations'
import PrintTableModal from '@/components/ssmsComponents/PritableModal'
import InspectionForm from './InspectionForm'

import dynamic from 'next/dynamic'

const InspectionTableFilters = dynamic(() => import('./InspectionTableFilters'), { ssr: false })
import InspectionTable from './InspectionTable'

// Server Action Imports
import { deleteInspectionAction } from '@/server/actions/inspectionActions'

// Utility Imports
import { toUiPage, toUrlPage, parsePage, parsePageSize, DEFAULT_PAGE_SIZE } from '@/lib/pagination'
import { getLocalizedUrl } from '@/utils/i18n'

import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import ExportButton from '@/components/shared/ExportButton'
import { inspectionExportColumns } from '@/utils/exportColumns'

// ─── Empty state ──────────────────────────────────────────────────────────────

const EmptyState = ({
  hasFilters
}: {
  hasFilters: boolean
}) => {
  const t = useInspectionTranslations()
  
  return (
  <Card
    elevation={0}
    sx={{ border: '2px dashed', borderColor: 'divider', borderRadius: 2, textAlign: 'center', py: 8, px: 3 }}
  >
    <Box
      sx={{
        width: 64,
        height: 64,
        borderRadius: '50%',
        bgcolor: 'action.hover',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        mb: 2
      }}
    >
      <i className='ri-file-search-line' style={{ fontSize: 32, opacity: 0.4 }} />
    </Box>
    <Typography variant='h6' fontWeight={600} color='text.secondary' sx={{ mb: 1 }}>
      {hasFilters ? t?.common?.noResults || 'No Results Found' : t?.table?.noInspections || 'No Inspections Available'}
    </Typography>
    <Typography variant='body2' color='text.disabled' sx={{ mb: 3, maxWidth: 340, mx: 'auto' }}>
      {hasFilters ? t?.common?.noResultsHint || 'Try adjusting your search or filter to find what you\'re looking for.' : t?.table?.noInspectionsHint || 'Create your first inspection to get started'}
    </Typography>
    {!hasFilters && (
      <PermissionGate permission={PERMISSIONS.INSPECTIONS.CREATE}>
        <OpenDialogOnElementClick
          element={Button}
          elementProps={{
            variant: 'contained',
            startIcon: <i className='ri-add-line' />,
            children: t?.table?.addNew || 'Add New Inspection'
          }}
          dialog={InspectionForm}
          dialogProps={{ onSuccess: () => {} }}
        />
      </PermissionGate>
    )}
  </Card>
)
}

const LoadingState = () => (
  <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 10 }}>
    <CircularProgress size={36} />
  </Box>
)

// ─── Container ────────────────────────────────────────────────────────────────

type InspectionsListTableProps = {
  initialData?: InspectionListResponse
  inspectors?: UserType[]
  departments?: Department[]
  templates?: InspectionTemplateType[]
}

const EMPTY_INSPECTORS: never[] = []
const EMPTY_DEPARTMENTS: never[] = []
const EMPTY_TEMPLATES: never[] = []

const InspectionsListTable = ({
  initialData,
  inspectors: ssrInspectors = EMPTY_INSPECTORS,
  departments: ssrDepartments = EMPTY_DEPARTMENTS,
  templates: ssrTemplates = EMPTY_TEMPLATES
}: InspectionsListTableProps = {}) => {
  const router = useRouter()

  const params = useParams()
  const { lang } = params
  const langValue = (Array.isArray(lang) ? lang[0] : lang) || 'en'

  const dictionary = useDictionary()
  const t = useInspectionTranslations()
  const tableRef = useRef<HTMLDivElement>(null)

  const buttonProps = (children: string, color: ThemeColor, variant: ButtonProps['variant']): ButtonProps => ({
    children,
    color,
    variant
  })

  // ===== STATE DOMAINS =====
  
  // 1. DATA STATE - SSR ONLY, NO CLIENT FETCHING
  const data = initialData?.items ?? []
  const totalRows = initialData?.totalCount ?? 0
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // 2. PAGINATION STATE - SIMPLE VALUES (URL-driven via handlers)
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)

  // 3. FILTER STATE - HYDRATION-SAFE INITIALIZATION FROM URL
  const [globalFilter, setGlobalFilter] = useState(() => {
    if (typeof window === 'undefined') return ''
    const params = new URLSearchParams(window.location.search)

    
return params.get('SearchTerm') || ''
  })
  
  const [filters, setFilters] = useState(() => {
    if (typeof window === 'undefined') {
      return {
        status: '',
        inspectorId: '',
        from: '',
        to: ''
      }
    }

    const params = new URLSearchParams(window.location.search)

    
return {
      status: params.get('status') || '',
      inspectorId: params.get('inspectorId') || '',
      from: params.get('from') || '',
      to: params.get('to') || ''
    }
  })

  // 4. LOOKUP STATE - SSR ONLY
  const [inspectors, setInspectors] = useState(ssrInspectors)
  const [templates, setTemplates] = useState<InspectionTemplateType[]>(ssrTemplates)
  const [departments, setDepartments] = useState<Department[]>(ssrDepartments)

  // 5. UI STATE (Dialogs / UX)
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false)
  const [inspectionToDelete, setInspectionToDelete] = useState<{ id: string; number: string } | null>(null)
  const [deleting, setDeleting] = useState(false)
  
  // Lazy loading state for inspection details
  const [selectedInspection, setSelectedInspection] = useState<InspectionDataType | null>(null)
  const [loadingInspection, setLoadingInspection] = useState<string | null>(null)
  
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const showSnackbar = (message: string, severity: 'success' | 'error') =>
    setSnackbar({ open: true, message, severity })
  
  // ===== EFFECTS FOR LOOKUP DATA =====
  // Client-side fallback for lookup data if SSR fails
  useEffect(() => {
    if (ssrDepartments.length > 0) setDepartments(ssrDepartments)
    if (ssrTemplates.length > 0) setTemplates(ssrTemplates)
    
    // Only fetch client-side if SSR data is empty
    if (ssrDepartments.length === 0 || ssrTemplates.length === 0) {
      const fetchLookupData = async () => {
        try {
          const [templatesData, departmentsData] = await Promise.all([
            ssrTemplates.length === 0 ? getInspectionTemplates() : Promise.resolve(ssrTemplates),
            ssrDepartments.length === 0 ? getDepartments() : Promise.resolve(ssrDepartments)
          ])

          if (ssrTemplates.length === 0) setTemplates(templatesData || [])
          if (ssrDepartments.length === 0) setDepartments((departmentsData as Department[]) || [])
        } catch (error) {
          console.error('Failed to fetch lookup data:', error)
        }
      }
      
      fetchLookupData()
    }
  }, [ssrDepartments, ssrTemplates])
  
  // ===== STABLE CALLBACKS =====
  const handleStatusFilterChange = useCallback((value: string) => {
    handleFiltersChange({ ...filters, status: value })
  }, [filters])

  const handleInspectorFilterChange = useCallback((value: string) => {
    handleFiltersChange({ ...filters, inspectorId: value })
  }, [filters])

  const handleFromDateChange = useCallback((value: string) => {
    handleFiltersChange({ ...filters, from: value })
  }, [filters])

  const handleToDateChange = useCallback((value: string) => {
    handleFiltersChange({ ...filters, to: value })
  }, [filters])
  
  // ===== DEBOUNCED FILTERING =====
  const debouncedGlobalFilter = useRef('')
  const debounceTimer = useRef<NodeJS.Timeout | null>(null)
  
  const debouncedUpdateUrl = useCallback((searchTerm: string) => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current)
    }
    
    debounceTimer.current = setTimeout(() => {
      if (typeof window === 'undefined') return
      
      const params = new URLSearchParams(window.location.search)
      
      if (searchTerm.trim()) {
        params.set('SearchTerm', searchTerm.trim())
      } else {
        params.delete('SearchTerm')
      }
      
      params.delete('page') // Reset to first page when filtering
      
      const newUrl = `?${params.toString()}`
      const currentUrl = window.location.search
      
      // URL equality guard - prevent redundant navigation
      if (newUrl !== currentUrl) {
        router.replace(newUrl, { scroll: false })
      }
    }, 400) // 400ms debounce for better UX
  }, [router])

  // ===== HANDLER BLOCKS =====
  
  // 1. FILTER HANDLERS BLOCK - DEBOUNCED + URL DRIVEN
  const handleGlobalFilterChange = (value: string) => {
    setGlobalFilter(value)
    setPage(0) // Reset to first page
    debouncedGlobalFilter.current = value
    debouncedUpdateUrl(value)
  }

  const handleFiltersChange = (newFilters: typeof filters) => {
    setFilters(newFilters)
    setPage(0) // Reset to first page
    
    if (typeof window === 'undefined') return
    
    const params = new URLSearchParams(window.location.search)
    
    // Update filter parameters
    if (newFilters.status) params.set('status', newFilters.status)
    else params.delete('status')
    
    if (newFilters.inspectorId) params.set('inspectorId', newFilters.inspectorId)
    else params.delete('inspectorId')
    
    if (newFilters.from) params.set('from', newFilters.from)
    else params.delete('from')
    
    if (newFilters.to) params.set('to', newFilters.to)
    else params.delete('to')
    
    params.delete('page') // Reset to first page when filtering
    
    const newUrl = `?${params.toString()}`
    const currentUrl = window.location.search
    
    // URL equality guard - prevent redundant navigation
    if (newUrl !== currentUrl) {
      router.replace(newUrl, { scroll: false })
    }
  }

  const handleClearFilters = () => {
    setGlobalFilter('')
    setFilters({ status: '', inspectorId: '', from: '', to: '' })
    setPage(0) // Reset to first page
    
    if (typeof window === 'undefined') return
    
    const params = new URLSearchParams(window.location.search)
    
    // Remove all filter parameters
    params.delete('SearchTerm')
    params.delete('status')
    params.delete('inspectorId')
    params.delete('from')
    params.delete('to')
    params.delete('page')
    
    const newUrl = `?${params.toString()}`
    const currentUrl = window.location.search
    
    // URL equality guard - prevent redundant navigation
    if (newUrl !== currentUrl) {
      router.replace(newUrl, { scroll: false })
    }
  }

  // 2. PAGINATION HANDLERS BLOCK
  const handlePageChange = (newPage: number) => {
    setPage(newPage)
    
    if (typeof window === 'undefined') return
    
    const params = new URLSearchParams(window.location.search)
    
    if (newPage > 0) {
      params.set('page', String(toUrlPage(newPage)))
    } else {
      params.delete('page')
    }
    
    const newUrl = `?${params.toString()}`
    const currentUrl = window.location.search
    
    // URL equality guard - prevent redundant navigation
    if (newUrl !== currentUrl) {
      router.replace(newUrl, { scroll: false })
    }
  }

  const handlePageSizeChange = (newPageSize: number) => {
    setPageSize(newPageSize)
    setPage(0) // Reset to first page when changing page size
    
    if (typeof window === 'undefined') return
    
    const params = new URLSearchParams(window.location.search)
    
    if (newPageSize !== DEFAULT_PAGE_SIZE) {
      params.set('pageSize', String(newPageSize))
    } else {
      params.delete('pageSize')
    }
    
    params.delete('page') // Reset to first page when changing page size
    
    const newUrl = `?${params.toString()}`
    const currentUrl = window.location.search
    
    // URL equality guard - prevent redundant navigation
    if (newUrl !== currentUrl) {
      router.replace(newUrl, { scroll: false })
    }
  }

  // 3. CRUD HANDLERS BLOCK - SERVER ACTIONS ONLY + LAZY LOADING
  const handleView = async (inspection: InspectionListItemDTO) => {
    setLoadingInspection(inspection.id)
    
    try {
      const fullInspection = await getInspectionById(inspection.id)

      setSelectedInspection(fullInspection)

      // TODO: Open view modal or navigate to detail page
      console.log('Loaded inspection details:', fullInspection.inspectionNumber)
    } catch (error) {
      console.error('Failed to load inspection details:', error)
      showSnackbar(t?.table?.snackbar?.loadFailed || 'Failed to load inspection details', 'error')
    } finally {
      setLoadingInspection(null)
    }
  }

  const handleEdit = async (inspection: InspectionListItemDTO) => {
    setLoadingInspection(inspection.id)
    
    try {
      const fullInspection = await getInspectionById(inspection.id)

      setSelectedInspection(fullInspection)

      // TODO: Open edit modal with full data
      console.log('Loaded inspection for edit:', fullInspection.inspectionNumber)
    } catch (error) {
      console.error('Failed to load inspection for edit:', error)
      showSnackbar(t?.table?.snackbar?.loadFailed || 'Failed to load inspection for editing', 'error')
    } finally {
      setLoadingInspection(null)
    }
  }

  const handleDelete = (id: string, number: string) => {
    setInspectionToDelete({ id, number })
    setOpenDeleteDialog(true)
  }

  const handleDeleteInspection = async () => {
    if (!inspectionToDelete) return
    
    setDeleting(true)

    try {
      const result = await deleteInspectionAction(inspectionToDelete.id)

      if (!result.success) {
        showSnackbar(result.error || t?.table?.snackbar?.deleted || 'Failed to delete inspection', 'error')
        
return
      }

      showSnackbar(t?.table?.snackbar?.deleted || 'Inspection deleted successfully', 'success')

      // No manual refetch - SSR revalidation handles data refresh
    } catch (err) {
      showSnackbar(t?.table?.snackbar?.deleted || 'Failed to delete inspection', 'error')
    } finally {
      setDeleting(false)
      setOpenDeleteDialog(false)
      setInspectionToDelete(null)
    }
  }

  const handleAddSuccess = () => {
    // No manual refetch - SSR revalidation handles data refresh
    showSnackbar(t?.table?.snackbar?.created || 'Inspection created successfully', 'success')
  }

  
  
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Page Header - matching Risk module pattern */}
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
                bgcolor: 'primary.lighter',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <InspectionPanel style={{ width: 18, height: 18, color: 'var(--mui-palette-primary-main)' }} />
            </Box>
            <Typography variant='h5' fontWeight={700}>
              {t?.table?.title || 'Inspections'}
            </Typography>
          </Box>
          <Typography variant='body2' color='text.secondary' sx={{ ml: 6.25 }}>
            {'Filter and manage inspections'}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <PermissionGate permission={PERMISSIONS.INSPECTIONS.CHECKLISTS_MANAGE}>
            <Button
              variant='outlined'
              color='secondary'
              startIcon={<span className='ri-file-list-3-line' style={{ fontSize: 16 }} />}
              onClick={() => router.push(`/${lang}/inspection-templates`)}
              sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '10px', height: 40, px: 2.5 }}
            >
              {t?.template?.manageTemplates || 'Templates'}
            </Button>
            <Button
              variant='outlined'
              color='secondary'
              startIcon={<span className='ri-list-check-2' style={{ fontSize: 16 }} />}
              onClick={() => router.push(`/${lang}/inspection-types`)}
              sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '10px', height: 40, px: 2.5 }}
            >
              {t?.template?.types || 'Types'}
            </Button>
            <Button
              variant='outlined'
              color='secondary'
              startIcon={<span className='ri-survey-line' style={{ fontSize: 16 }} />}
              onClick={() => router.push(`/${lang}/inspection-checklists`)}
              sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '10px', height: 40, px: 2.5 }}
            >
              {t?.template?.checklists || 'Checklists'}
            </Button>
          </PermissionGate>
          <PermissionGate permission={PERMISSIONS.INSPECTIONS.CREATE}>
            <OpenDialogOnElementClick
              element={Button}
              elementProps={{
                variant: 'contained',
                startIcon: <i className='ri-add-line' />,
                sx: { textTransform: 'none', fontWeight: 600, borderRadius: '10px', height: 40, px: 2.5 },
                children: t?.form?.addTitle || 'Add New Inspection'
              }}
              dialog={InspectionForm}
              dialogProps={{ onSuccess: handleAddSuccess }}
            />
          </PermissionGate>
          <ExportButton
            fetcher={async () => {
              const response = await getInspections({ Page: 1, PageSize: 10000 })
              return response.items || []
            }}
            columns={inspectionExportColumns}
            filename='inspections'
            sheetName='Inspections'
            langValue={langValue}
            permission={PERMISSIONS.EXPORT.ANY}
          />
      </Box>
    </Box>

      {/* Filter bar */}
      <InspectionTableFilters
        showFilters={true}
        globalFilter={globalFilter}
        statusFilter={filters.status}
        inspectorIdFilter={filters.inspectorId}
        fromDate={filters.from}
        toDate={filters.to}
        inspectors={inspectors}
        langValue={langValue}
        onToggleFilters={() => {}}
        onGlobalFilterChange={handleGlobalFilterChange}
        onStatusFilterChange={handleStatusFilterChange}
        onInspectorFilterChange={handleInspectorFilterChange}
        onFromDateChange={handleFromDateChange}
        onToDateChange={handleToDateChange}
        onClearFilters={handleClearFilters}
      />
      {/* Table / Empty / Loading */}
      {loading ? <LoadingState /> : error ? (
        <Alert severity='error' sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : data.length === 0 ? (
        <EmptyState 
          hasFilters={!!(globalFilter || filters.status || filters.inspectorId || filters.from || filters.to)}
        />
      ) : (
        <InspectionTable
          data={data.map(item => item as InspectionListItemDTO)}
          loading={loading}
          error={error}
          pagination={{ pageIndex: page, pageSize }}
          totalCount={totalRows}
          langValue={langValue}
          tableRef={tableRef}
          templates={templates}
          departments={departments}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onView={handleView}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={openDeleteDialog}
        itemName={inspectionToDelete?.number || ''}
        deleting={deleting}
        onClose={() => setOpenDeleteDialog(false)}
        onConfirm={handleDeleteInspection}
      />

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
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

export default InspectionsListTable
