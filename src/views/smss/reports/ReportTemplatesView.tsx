'use client'

/**
 * Report Templates — client container.
 *
 * Lists templates with create/edit modal, toggle, and delete.
 */

import { useEffect, useRef, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import TablePagination from '@mui/material/TablePagination'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import CircularProgress from '@mui/material/CircularProgress'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Switch from '@mui/material/Switch'
import Alert from '@mui/material/Alert'
import Snackbar from '@mui/material/Snackbar'
import { getTemplates } from '@/services/reportService'
import { deleteTemplateAction, toggleTemplateAction } from '@/server/actions/reportActions'
import { toUiPage, toUrlPage, parsePage, parsePageSize, DEFAULT_PAGE_SIZE } from '@/lib/pagination'
import type { ReportTemplateListResponse, ReportTemplate } from '@/types/reports'
import AddTemplateModal from './AddTemplateModal'
import { useReportsTranslations } from '@/hooks/useReportsTranslations'

interface Props {
  initialData?: ReportTemplateListResponse
}

const ReportTemplatesView = ({ initialData }: Props) => {
  const router = useRouter()
  const searchParams = useSearchParams()
  const t = useReportsTranslations()

  const [data, setData] = useState<ReportTemplate[]>(initialData?.items ?? [])
  const [totalRows, setTotalRows] = useState(initialData?.totalCount ?? 0)
  const [loading, setLoading] = useState(false)
  const [togglingId, setTogglingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [editTemplate, setEditTemplate] = useState<ReportTemplate | null>(null)
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const [page, setPage] = useState(() => toUiPage(parsePage(Object.fromEntries(searchParams))))
  const [pageSize, setPageSize] = useState(() => parsePageSize(Object.fromEntries(searchParams)))
  const [search, setSearch] = useState(() => searchParams.get('SearchTerm') || '')

  const hasHydratedRef = useRef(initialData !== undefined)
  const prevInitialDataRef = useRef(initialData)

  const showSnackbar = (message: string, severity: 'success' | 'error') =>
    setSnackbar({ open: true, message, severity })

  useEffect(() => {
    if (initialData && initialData !== prevInitialDataRef.current) {
      prevInitialDataRef.current = initialData
      setData(initialData.items ?? [])
      setTotalRows(initialData.totalCount ?? 0)
      hasHydratedRef.current = false
    }
  }, [initialData])

  const fetchData = async () => {
    setLoading(true)
    try {
      const res = await getTemplates({ Page: toUrlPage(page), PageSize: pageSize, SearchTerm: search || undefined })
      setData(res.items ?? [])
      setTotalRows(res.totalCount ?? 0)
    } catch {
      setData([])
      setTotalRows(0)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (hasHydratedRef.current) {
      hasHydratedRef.current = false
      return
    }
    fetchData()
  }, [page, pageSize, search])

  useEffect(() => {
    if (hasHydratedRef.current) return
    const params = new URLSearchParams()
    if (search) params.set('SearchTerm', search)
    if (page > 0) params.set('page', String(toUrlPage(page)))
    if (pageSize !== DEFAULT_PAGE_SIZE) params.set('pageSize', String(pageSize))
    router.replace(`?${params.toString()}`, { scroll: false })
  }, [search, page, pageSize])

  const handleToggle = async (id: string, currentIsActive: boolean) => {
    setTogglingId(id)
    setData(prev => prev.map(tmpl => (tmpl.id === id ? { ...tmpl, isActive: !tmpl.isActive } : tmpl)))
    const result = await toggleTemplateAction(id, !currentIsActive)
    if (!result.success) {
      setData(prev => prev.map(tmpl => (tmpl.id === id ? { ...tmpl, isActive: currentIsActive } : tmpl)))
      showSnackbar(result.error ?? t?.templates?.snackbar?.toggleFailed ?? 'Failed to toggle template', 'error')
    } else {
      showSnackbar(t?.templates?.snackbar?.toggleSuccess ?? 'Template updated', 'success')
    }
    setTogglingId(null)
  }

  const handleDelete = async (id: string) => {
    setDeletingId(id)
    const result = await deleteTemplateAction(id)
    if (result.success) {
      showSnackbar(t?.templates?.snackbar?.deleted ?? 'Template deleted', 'success')
      fetchData()
    } else {
      showSnackbar(result.error ?? t?.templates?.snackbar?.deleteFailed ?? 'Failed to delete template', 'error')
    }
    setDeletingId(null)
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Header */}
      <Box
        sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: '10px',
              bgcolor: '#775DD015',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <i className='ri-file-settings-line' style={{ fontSize: 18, color: '#775DD0' }} />
          </Box>
          <Box>
            <Typography variant='h5' fontWeight={700}>
              {t?.templates?.title ?? 'Report Templates'}
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              {totalRows} {t?.templates?.subtitle ?? 'templates'}
            </Typography>
          </Box>
        </Box>
        <Button
          variant='contained'
          startIcon={<i className='ri-add-line' />}
          onClick={() => {
            setEditTemplate(null)
            setModalOpen(true)
          }}
          sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '10px', height: 40, px: 2.5 }}
        >
          {t?.templates?.addButton ?? 'New Template'}
        </Button>
      </Box>

      {/* Search */}
      <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px', p: 2 }}>
        <TextField
          size='small'
          placeholder={t?.templates?.searchPlaceholder ?? 'Search templates…'}
          value={search}
          onChange={e => {
            setSearch(e.target.value)
            setPage(0)
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position='start'>
                <i className='ri-search-line' style={{ fontSize: 18, opacity: 0.5 }} />
              </InputAdornment>
            )
          }}
          sx={{ width: 320 }}
        />
      </Card>

      {/* Table */}
      <Card
        elevation={0}
        sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px', overflow: 'hidden' }}
      >
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
            <CircularProgress size={36} />
          </Box>
        ) : data.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <i className='ri-file-settings-line' style={{ fontSize: 48, opacity: 0.2 }} />
            <Typography variant='h6' color='text.secondary' sx={{ mt: 2 }}>
              {t?.templates?.noItems ?? 'No templates found'}
            </Typography>
          </Box>
        ) : (
          <>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: 'action.hover' }}>
                    <TableCell sx={{ fontWeight: 700 }}>{t?.templates?.columns?.name ?? 'Name'}</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>{t?.templates?.columns?.type ?? 'Type'}</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>{t?.templates?.columns?.parameters ?? 'Parameters'}</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>{t?.templates?.columns?.status ?? 'Status'}</TableCell>
                    <TableCell align='right' sx={{ fontWeight: 700 }}>
                      {t?.templates?.columns?.actions ?? 'Actions'}
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {data.map(row => (
                    <TableRow key={row.id} hover>
                      <TableCell>
                        <Typography variant='body2' fontWeight={600}>
                          {row.name}
                        </Typography>
                        {row.description && (
                          <Typography variant='caption' color='text.secondary'>
                            {row.description}
                          </Typography>
                        )}
                      </TableCell>
                      <TableCell>
                        <Typography variant='body2' color='text.secondary'>
                          {row.typeName}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                          {row.requiredParameters?.map(p => (
                            <Chip
                              key={p}
                              label={p}
                              size='small'
                              variant='outlined'
                              sx={{ fontSize: '0.65rem', height: 20 }}
                            />
                          ))}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Switch
                          checked={row.isActive}
                          onChange={() => handleToggle(row.id, row.isActive)}
                          disabled={togglingId === row.id}
                          size='small'
                          color='success'
                        />
                      </TableCell>
                      <TableCell align='right'>
                        <Tooltip title={t?.common?.edit ?? 'Edit'}>
                          <IconButton
                            size='small'
                            onClick={() => {
                              setEditTemplate(row)
                              setModalOpen(true)
                            }}
                          >
                            <i className='ri-edit-line' style={{ fontSize: 18 }} />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title={t?.common?.delete ?? 'Delete'}>
                          <IconButton
                            size='small'
                            color='error'
                            onClick={() => handleDelete(row.id)}
                            disabled={deletingId === row.id}
                          >
                            {deletingId === row.id ? (
                              <CircularProgress size={16} />
                            ) : (
                              <i className='ri-delete-bin-line' style={{ fontSize: 18 }} />
                            )}
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              component='div'
              count={totalRows}
              page={page}
              rowsPerPage={pageSize}
              rowsPerPageOptions={[5, 10, 25, 50]}
              onPageChange={(_, p) => setPage(p)}
              onRowsPerPageChange={e => {
                setPageSize(Number(e.target.value))
                setPage(0)
              }}
            />
          </>
        )}
      </Card>

      <AddTemplateModal
        open={modalOpen}
        template={editTemplate}
        onClose={() => setModalOpen(false)}
        onSuccess={() => {
          setModalOpen(false)
          fetchData()
          showSnackbar(
            editTemplate
              ? (t?.templates?.snackbar?.updated ?? 'Template updated')
              : (t?.templates?.snackbar?.created ?? 'Template created'),
            'success'
          )
        }}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar(s => ({ ...s, open: false }))}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default ReportTemplatesView
