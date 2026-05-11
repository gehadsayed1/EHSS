'use client'

/**
 * EnvironmentalCasesList — Client Container (list page)
 *
 * SSR CONTRACT:
 *   - initialCases comes from SSR (Server Component) — NEVER re-fetched
 *   - initialTemplates comes from SSR — used for form + filter dropdowns
 *   - URL drives all filter/pagination state
 *   - Mutations go through server actions only
 *
 * FORBIDDEN:
 *   - Fetching cases client-side
 *   - React Query
 *   - Direct axios for mutations
 */

import { useState, useCallback, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Box, Typography, Button, Alert, Snackbar, CircularProgress } from '@mui/material'
import { Leaf } from 'lucide-react'

import CaseTableFilters from '../components/CaseTableFilters'
import CaseTable from '../components/CaseTable'
import CreateCaseForm from '../create/CreateCaseForm'
import DeleteConfirmDialog from '@/components/dialogs/DeleteConfirmDialog'
import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'

import { deleteCaseAction } from '@/server/actions/environmentalActions'
import type {
  CaseListItemDTO,
  CaseListResponse,
  EnvironmentalTemplateListItemDTO
} from '@/services/operations-safety-services/environmental'
import { parsePage, parsePageSize, DEFAULT_PAGE_SIZE, toUrlPage } from '@/lib/pagination'
import type { CaseFilters } from '../components/CaseTableFilters'

// ─── Empty state ──────────────────────────────────────────────────────────────

const EmptyState = ({
  hasFilters,
  isAr,
  ssrTemplates
}: {
  hasFilters: boolean
  isAr: boolean
  ssrTemplates: EnvironmentalTemplateListItemDTO[]
}) => (
  <Box
    sx={{
      border: '2px dashed',
      borderColor: 'divider',
      borderRadius: '14px',
      textAlign: 'center',
      py: 10,
      px: 3
    }}
  >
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
      {hasFilters
        ? isAr
          ? 'لا توجد نتائج'
          : 'No Results Found'
        : isAr
          ? 'لا توجد حالات بيئية'
          : 'No Environmental Cases'}
    </Typography>
    <Typography variant='body2' color='text.disabled' sx={{ mb: 3, maxWidth: 340, mx: 'auto' }}>
      {hasFilters
        ? isAr
          ? 'جرب تعديل الفلاتر للعثور على ما تبحث عنه'
          : 'Try adjusting your filters'
        : isAr
          ? 'أنشئ أول حالة بيئية للبدء'
          : 'Create your first environmental case to get started'}
    </Typography>
    {!hasFilters && (
      <OpenDialogOnElementClick
        element={Button}
        elementProps={{
          variant: 'contained',
          color: 'success',
          startIcon: <i className='ri-add-line' />,
          children: isAr ? 'إنشاء حالة جديدة' : 'Create New Case'
        }}
        dialog={CreateCaseForm}
        dialogProps={{ ssrTemplates, onSuccess: () => {} }}
      />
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
  const isAr = langValue === 'ar'

  // ── DATA STATE — SSR ONLY, NEVER RE-FETCHED ──────────────────────────────
  const data: CaseListItemDTO[] = initialCases?.items ?? []
  const totalRows = initialCases?.totalCount ?? 0

  // ── PAGINATION STATE ─────────────────────────────────────────────────────
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)

  // ── FILTER STATE — URL-driven ────────────────────────────────────────────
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

  // ── UI STATE ─────────────────────────────────────────────────────────────
  const [caseToDelete, setCaseToDelete] = useState<{ id: string; number: string } | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const debounceTimer = useRef<NodeJS.Timeout | null>(null)

  const showSnackbar = (message: string, severity: 'success' | 'error') =>
    setSnackbar({ open: true, message, severity })

  // ── URL SYNC ─────────────────────────────────────────────────────────────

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
      if (newUrl !== window.location.search) router.replace(newUrl, { scroll: false })
    },
    [router]
  )

  // ── FILTER HANDLERS ───────────────────────────────────────────────────────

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

  // ── PAGINATION HANDLERS ───────────────────────────────────────────────────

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

  // ── DELETE HANDLER ────────────────────────────────────────────────────────

  const handleDeleteConfirm = async () => {
    if (!caseToDelete) return
    setDeleting(true)
    try {
      const result = await deleteCaseAction(caseToDelete.id)
      if (!result.success) {
        showSnackbar(result.error || (isAr ? 'فشل الحذف' : 'Failed to delete case'), 'error')
        return
      }
      showSnackbar(isAr ? 'تم حذف الحالة بنجاح' : 'Case deleted successfully', 'success')
      // No manual refetch — SSR revalidation via updateTag handles data refresh
    } catch {
      showSnackbar(isAr ? 'حدث خطأ أثناء الحذف' : 'An error occurred while deleting', 'error')
    } finally {
      setDeleting(false)
      setCaseToDelete(null)
    }
  }

  const handleCreateSuccess = () => {
    showSnackbar(isAr ? 'تم إنشاء الحالة بنجاح' : 'Case created successfully', 'success')
  }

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
              {isAr ? 'الحالات البيئية والمهنية' : 'Environmental Cases'}
            </Typography>
          </Box>
          <Typography variant='body2' color='text.secondary' sx={{ ml: 6.25 }}>
            {isAr
              ? 'إدارة حالات عدم الامتثال البيئي والصحة المهنية'
              : 'Manage environmental and occupational health non-compliance cases'}
          </Typography>
        </Box>

        <OpenDialogOnElementClick
          element={Button}
          elementProps={{
            variant: 'contained',
            color: 'success',
            startIcon: <i className='ri-add-line' />,
            sx: { textTransform: 'none', fontWeight: 600, borderRadius: '10px', height: 40, px: 2.5 },
            children: isAr ? 'إنشاء حالة جديدة' : 'New Case'
          }}
          dialog={CreateCaseForm}
          dialogProps={{ ssrTemplates: initialTemplates, onSuccess: handleCreateSuccess }}
        />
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
        <EmptyState hasFilters={hasFilters} isAr={isAr} ssrTemplates={initialTemplates} />
      ) : (
        <CaseTable
          data={data}
          loading={false}
          error={null}
          pagination={{ pageIndex: page, pageSize }}
          totalCount={totalRows}
          langValue={langValue}
          onDelete={(id, number) => setCaseToDelete({ id, number })}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
        />
      )}

      {/* Delete dialog */}
      <DeleteConfirmDialog
        open={!!caseToDelete}
        itemName={caseToDelete?.number || ''}
        deleting={deleting}
        onClose={() => setCaseToDelete(null)}
        onConfirm={handleDeleteConfirm}
      />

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
