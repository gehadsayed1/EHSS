'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { useParams, useRouter } from 'next/navigation'

import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  IconButton,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  Autocomplete
} from '@mui/material'
import type { TextFieldProps } from '@mui/material/TextField'
import { toast } from 'react-hot-toast'

import { useDictionary } from '@/contexts/DictionaryContext'
import DeleteConfirmDialog from '@/components/dialogs/DeleteConfirmDialog'
import { useTrainingCertificates } from '@/hooks/useTrainingCertificates'
import { getUsers } from '@/services/usersService'
import { getProgramsList } from '@/services/training/programs'
import {
  deleteCertificate,
  downloadCertificate,
  getExpiringCertificates,
  uploadCertificateFile,
  type TrainingCertificate
} from '@/services/training/certificates'
import type { TrainingProgram } from '@/types/training'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import ExportButton from '@/components/shared/ExportButton'
import { certificateExportColumns } from '@/utils/exportColumns'

import CertificateFormDrawer from './CertificateFormDrawer'

interface EmployeeOption {
  id: string
  label: string
}

const DebouncedInput = ({
  value: initialValue,
  onChange,
  debounce = 500,
  slotProps: slotPropsProp,
  inputProps,
  ...rest
}: {
  value: string | number
  onChange: (value: string | number) => void
  debounce?: number
} & Omit<TextFieldProps, 'onChange'>) => {
  const [value, setValue] = useState(initialValue)
  const onChangeRef = useRef(onChange)

  useEffect(() => {
    onChangeRef.current = onChange
  })

  useEffect(() => {
    setValue(initialValue)
  }, [initialValue])

  const hasMounted = useRef(false)

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true

      return
    }

    const timeout = setTimeout(() => {
      onChangeRef.current(value)
    }, debounce)

    return () => clearTimeout(timeout)
  }, [value, debounce])

  const htmlSlot =
    slotPropsProp && typeof slotPropsProp.htmlInput === 'object' && slotPropsProp.htmlInput !== null
      ? slotPropsProp.htmlInput
      : {}

  return (
    <TextField
      {...rest}
      value={value}
      onChange={e => setValue(e.target.value)}
      size='small'
      suppressHydrationWarning
      slotProps={{
        ...slotPropsProp,
        htmlInput: {
          ...htmlSlot,
          ...(inputProps || {}),
          suppressHydrationWarning: true
        }
      }}
    />
  )
}

const CertificatesList = () => {
  const params = useParams()
  const locale = params.lang as string
  const router = useRouter()
  const dictionary = useDictionary()
  const t = (dictionary as any)?.training?.certificates || {}
  const shared = (dictionary as any)?.shared || {}

  const {
    data: rows,
    loading,
    error,
    params: listParams,
    setParams: setListParams,
    meta,
    refresh
  } = useTrainingCertificates({
    page: 1,
    pageSize: 10,
    searchTerm: '',
    employeeId: '',
    programId: ''
  })

  const [expiring, setExpiring] = useState<TrainingCertificate[]>([])
  const [expiringLoading, setExpiringLoading] = useState(true)
  const [employeeOptions, setEmployeeOptions] = useState<EmployeeOption[]>([])
  const [programs, setPrograms] = useState<TrainingProgram[]>([])
  const [lookupsLoading, setLookupsLoading] = useState(true)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<TrainingCertificate | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [downloading, setDownloading] = useState<string | null>(null)
  const [uploadingId, setUploadingId] = useState<string | null>(null)

  useEffect(() => {
    if (!error) return
    toast.error(shared.messages?.error || error)
  }, [error, shared.messages?.error])

  useEffect(() => {
    const loadExpiring = async () => {
      try {
        setExpiringLoading(true)
        const exp = await getExpiringCertificates(30)

        setExpiring(exp)
      } catch (e) {
        console.error(e)
      } finally {
        setExpiringLoading(false)
      }
    }

    loadExpiring()
  }, [])

  useEffect(() => {
    const mapUsers = (list: unknown): EmployeeOption[] => {
      if (!Array.isArray(list)) return []
      const seen = new Set<string>()
      const out: EmployeeOption[] = []

      for (const raw of list as Record<string, unknown>[]) {
        const id = String(raw.id ?? '')

        if (!id || seen.has(id)) continue

        if (raw.isActive === false) continue

        seen.add(id)

        const primary = locale === 'ar' ? (raw.fullNameAr ?? raw.fullName) : (raw.fullName ?? raw.fullNameAr)

        const label = String(primary ?? raw.userName ?? raw.email ?? id)

        out.push({ id, label })
      }

      out.sort((a, b) => a.label.localeCompare(b.label, locale === 'ar' ? 'ar' : 'en'))

      return out
    }

    const loadLookups = async () => {
      setLookupsLoading(true)

      try {
        const [empsR, progsR] = await Promise.allSettled([getUsers(), getProgramsList()])

        if (empsR.status === 'fulfilled') {
          setEmployeeOptions(mapUsers(empsR.value))
        } else {
          console.error(empsR.reason)
          setEmployeeOptions([])
        }

        if (progsR.status === 'fulfilled') {
          setPrograms(Array.isArray(progsR.value) ? progsR.value : [])
        } else {
          console.error(progsR.reason)
          setPrograms([])
        }
      } finally {
        setLookupsLoading(false)
      }
    }

    loadLookups()
  }, [locale])

  const hasActiveFilters = Boolean(listParams.searchTerm?.trim() || listParams.employeeId || listParams.programId)

  const handleDownload = async (cert: TrainingCertificate) => {
    try {
      setDownloading(cert.id)
      const blob = await downloadCertificate(cert.id)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')

      a.href = url
      a.download = cert.fileName || `certificate-${cert.certificateNumber || cert.id}.pdf`
      a.click()
      URL.revokeObjectURL(url)
      toast.success(locale === 'ar' ? 'تم بدء التحميل' : 'Download started')
    } catch (e: any) {
      console.error(e)
      let msg = shared.messages?.error || 'Download failed'

      if (e.response?.data instanceof Blob && e.response.data.type === 'application/json') {
        try {
          const text = await e.response.data.text()
          const json = JSON.parse(text)

          msg = json.message || json.title || msg
        } catch {}
      } else if (e.response?.data?.message) {
        msg = e.response.data.message
      }

      toast.error(msg)
    } finally {
      setDownloading(null)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return

    try {
      setDeleting(true)
      await deleteCertificate(deleteTarget.id)
      toast.success(shared.deleteSuccess || 'Deleted')
      setDeleteTarget(null)
      await refresh()
      void getExpiringCertificates(30)
        .then(setExpiring)
        .catch(() => {})
    } catch (e) {
      console.error(e)
      toast.error(shared.deleteFailed || 'Failed to delete')
    } finally {
      setDeleting(false)
    }
  }

  const handleUpload = async (cert: TrainingCertificate, file: File) => {
    try {
      setUploadingId(cert.id)
      await uploadCertificateFile(cert.id, file)
      toast.success(shared.messages?.success || (locale === 'ar' ? 'تم رفع الملف' : 'File uploaded'))
      await refresh()
    } catch (e) {
      console.error(e)
      toast.error(shared.messages?.error || (locale === 'ar' ? 'فشل رفع الملف' : 'Upload failed'))
    } finally {
      setUploadingId(null)
    }
  }

  const handleExportExpiring = async () => {
    try {
      setExpiringLoading(true)
      const data = await getExpiringCertificates(30)

      if (data.length === 0) {
        toast.error(locale === 'ar' ? 'لا توجد شهادات منتهية للتصدير' : 'No expiring certificates to export')

        return
      }

      const headers = [
        locale === 'ar' ? 'رقم الشهادة' : 'Certificate Number',
        locale === 'ar' ? 'اسم الموظف' : 'Employee Name',
        locale === 'ar' ? 'البرنامج' : 'Program',
        locale === 'ar' ? 'تاريخ الإصدار' : 'Issue Date',
        locale === 'ar' ? 'تاريخ الانتهاء' : 'Expiry Date'
      ]

      const rowsData = data.map(c => [
        c.certificateNumber || '',
        c.employeeName || '',
        c.programName || '',
        c.issueDate ? new Date(c.issueDate).toLocaleDateString() : '',
        c.expiryDate ? new Date(c.expiryDate).toLocaleDateString() : ''
      ])

      const csvContent = [headers, ...rowsData].map(r => r.join(',')).join('\n')
      const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')

      link.href = url
      link.setAttribute('download', `expiring-certificates-${new Date().toISOString().split('T')[0]}.csv`)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    } catch (e) {
      console.error(e)
      toast.error(shared.messages?.error || 'Export failed')
    } finally {
      setExpiringLoading(false)
    }
  }

  const formatDate = (iso?: string) => {
    if (!iso) return '—'

    return new Date(iso).toLocaleDateString(locale === 'ar' ? 'ar-EG' : undefined)
  }

  const isExpiringSoon = (cert: TrainingCertificate) => expiring.some(e => e.id === cert.id)

  const pageTitle =
    t.pageHeading ||
    t.subtitle ||
    (locale === 'ar' ? 'إصدار وإدارة شهادات إتمام التدريب' : 'Issue and manage training completion certificates')

  const filterEmployeeLabel = t.filterEmployee || (locale === 'ar' ? 'الموظف' : 'Employee')
  const filterProgramLabel = t.filterProgram || (locale === 'ar' ? 'البرنامج' : 'Program')

  const programLabel = useCallback(
    (p: TrainingProgram) => (locale === 'ar' ? p.nameAr || p.name : p.name || p.nameAr),
    [locale]
  )

  const sortedPrograms = useMemo(
    () => [...programs].sort((a, b) => programLabel(a).localeCompare(programLabel(b), locale === 'ar' ? 'ar' : 'en')),
    [programs, programLabel, locale]
  )

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap', mb: 4 }}>
        <Box
          sx={{
            width: 52,
            height: 52,
            borderRadius: 2,
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: 'primary.lighterOpacity',
            color: 'primary.main',
            boxShadow: theme => `0 2px 8px ${theme.palette.mode === 'dark' ? 'rgba(0,0,0,0.35)' : 'rgba(0,0,0,0.08)'}`
          }}
        >
          <i className='ri-award-line' style={{ fontSize: 28 }} />
        </Box>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography
            variant='h4'
            fontWeight={800}
            sx={{ letterSpacing: locale === 'ar' ? 0 : '-0.02em', lineHeight: 1.25 }}
          >
            {pageTitle}
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 0.5 }}>
            {t.title || (locale === 'ar' ? 'الشهادات التدريبية' : 'Training Certificates')}
          </Typography>
        </Box>
      </Box>

      {!expiringLoading && expiring.length > 0 && (
        <Card variant='outlined' sx={{ borderColor: 'warning.main', bgcolor: 'warning.lighterOpacity', mb: 3 }}>
          <CardContent sx={{ py: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <i className='ri-time-line' style={{ color: 'var(--mui-palette-warning-main)', fontSize: 22 }} />
              <Typography variant='body2' fontWeight={600} color='warning.dark'>
                {locale === 'ar'
                  ? `${expiring.length} شهادة ستنتهي خلال 30 يوماً`
                  : `${expiring.length} certificate${expiring.length > 1 ? 's' : ''} expiring within 30 days`}
              </Typography>
            </Box>
            <PermissionGate permission={PERMISSIONS.TRAINING_CERTIFICATES.VIEW}>
              <Button
                variant='outlined'
                size='small'
                color='warning'
                startIcon={<i className='ri-file-excel-2-line' />}
                onClick={handleExportExpiring}
                sx={{ fontWeight: 700 }}
              >
                {locale === 'ar' ? 'تصدير' : 'Export'}
              </Button>
            </PermissionGate>
          </CardContent>
        </Card>
      )}

      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: 3,
          mb: 6
        }}
      >
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            gap: 2,
            flex: { xs: '1 1 100%', md: '1 1 auto' }
          }}
        >
          <DebouncedInput
            label={shared.Search || (locale === 'ar' ? 'بحث' : 'Search')}
            InputLabelProps={{ shrink: true }}
            placeholder={locale === 'ar' ? 'رقم، موظف، برنامج…' : 'Number, employee, program…'}
            value={listParams.searchTerm || ''}
            onChange={value => setListParams(prev => ({ ...prev, searchTerm: String(value), page: 1 }))}
            InputProps={{
              startAdornment: (
                <InputAdornment position='start'>
                  <i
                    className='ri-search-line'
                    style={{ color: 'var(--mui-palette-primary-main)', fontSize: 20, marginBottom: '4px' }}
                  />
                </InputAdornment>
              )
            }}
            sx={{
              minWidth: { xs: '100%', sm: 250 },
              flex: { xs: '1 1 100%', sm: '0 1 auto' },
              '& .MuiOutlinedInput-root': {
                borderRadius: '8px',
                bgcolor: 'action.hover'
              }
            }}
          />

          <Autocomplete
            size='small'
            disabled={lookupsLoading}
            options={employeeOptions}
            getOptionLabel={opt => opt.label}
            isOptionEqualToValue={(opt, val) => opt.id === val.id}
            value={employeeOptions.find(e => e.id === listParams.employeeId) ?? null}
            onChange={(_, newVal) => setListParams(prev => ({ ...prev, employeeId: newVal?.id || '', page: 1 }))}
            sx={{
              minWidth: { xs: '100%', sm: 250 },
              flex: { xs: '1 1 100%', sm: '0 1 auto' },
              '& .MuiOutlinedInput-root': {
                borderRadius: '8px',
                bgcolor: 'action.hover',
                '& fieldset': { border: 'none' }
              }
            }}
            renderInput={inputParams => (
              <TextField
                {...inputParams}
                label={filterEmployeeLabel}
                InputLabelProps={{ shrink: true }}
                suppressHydrationWarning
              />
            )}
            noOptionsText={locale === 'ar' ? 'لا توجد نتائج' : 'No options'}
          />

          <Autocomplete
            size='small'
            disabled={lookupsLoading}
            options={sortedPrograms}
            getOptionLabel={opt => programLabel(opt)}
            isOptionEqualToValue={(opt, val) => opt.id === val.id}
            value={sortedPrograms.find(p => p.id === listParams.programId) ?? null}
            onChange={(_, newVal) => setListParams(prev => ({ ...prev, programId: newVal?.id || '', page: 1 }))}
            sx={{
              minWidth: { xs: '100%', sm: 250 },
              flex: { xs: '1 1 100%', sm: '0 1 auto' },
              '& .MuiOutlinedInput-root': {
                borderRadius: '8px',
                bgcolor: 'action.hover',
                '& fieldset': { border: 'none' }
              }
            }}
            renderInput={inputParams => (
              <TextField
                {...inputParams}
                label={filterProgramLabel}
                InputLabelProps={{ shrink: true }}
                suppressHydrationWarning
              />
            )}
            noOptionsText={locale === 'ar' ? 'لا توجد نتائج' : 'No options'}
          />
        </Box>

        <ExportButton
          fetcher={async () => {
            const { getCertificatesPaged } = await import('@/services/training/certificates')
            const result = await getCertificatesPaged({ pageSize: 10000 })
            return result.items || []
          }}
          columns={certificateExportColumns}
          filename='training-certificates'
          sheetName='Certificates'
          rtl={locale === 'ar'}
          buttonLabel={dictionary['shared']?.ExportExcel || (locale === 'ar' ? 'تصدير Excel' : 'Export Excel')}
          permission={PERMISSIONS.EXPORT.ANY}
        />
        <PermissionGate permission={PERMISSIONS.TRAINING_CERTIFICATES.CREATE}>
          <Button
            variant='contained'
            startIcon={<i className='ri-add-line' />}
            onClick={() => setDrawerOpen(true)}
            sx={{
              borderRadius: '8px',
              px: 6,
              py: 2.5,
              fontWeight: 700,
              boxShadow: '0 4px 12px rgba(var(--mui-palette-primary-mainChannel), 0.3)',
              marginInlineEnd: { xs: 0, sm: 10 }
            }}
          >
            {t.issue || t.issueCertificate || (locale === 'ar' ? 'إصدار شهادة' : 'Issue Certificate')}
          </Button>
        </PermissionGate>
      </Box>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : rows.length === 0 ? (
        <Card variant='outlined'>
          <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 8, gap: 2 }}>
            <i className='ri-award-line' style={{ fontSize: 48, opacity: 0.3 }} />
            <Typography color='text.secondary'>
              {hasActiveFilters
                ? locale === 'ar'
                  ? 'لا توجد نتائج'
                  : 'No results found'
                : t.empty || (locale === 'ar' ? 'لا توجد شهادات حتى الآن' : 'No certificates yet')}
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Card variant='outlined'>
          <Table size='small'>
            <TableHead sx={{ bgcolor: 'action.hover' }}>
              <TableRow>
                <TableCell>{t.certNumber || (locale === 'ar' ? 'رقم الشهادة' : 'Certificate #')}</TableCell>
                <TableCell>{t.employee || (locale === 'ar' ? 'الموظف' : 'Employee')}</TableCell>
                <TableCell>{t.program || (locale === 'ar' ? 'البرنامج' : 'Program')}</TableCell>
                <TableCell>{t.issueDate || (locale === 'ar' ? 'تاريخ الإصدار' : 'Issue Date')}</TableCell>
                <TableCell>{t.expiryDate || (locale === 'ar' ? 'تاريخ الانتهاء' : 'Expiry Date')}</TableCell>
                <TableCell>{t.status || (locale === 'ar' ? 'الحالة' : 'Status')}</TableCell>
                <TableCell align='center'>{shared.actions || (locale === 'ar' ? 'إجراءات' : 'Actions')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map(cert => (
                <TableRow
                  key={cert.id}
                  hover
                  sx={{ cursor: 'pointer' }}
                  onClick={() => router.push(`/${locale}/training/certificates/${cert.id}`)}
                >
                  <TableCell sx={{ fontWeight: 600 }}>{cert.certificateNumber || '—'}</TableCell>
                  <TableCell>{cert.employeeName || cert.employeeId}</TableCell>
                  <TableCell>{cert.programName || '—'}</TableCell>
                  <TableCell>{formatDate(cert.issueDate)}</TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {formatDate(cert.expiryDate)}
                      {isExpiringSoon(cert) && (
                        <Chip
                          label={locale === 'ar' ? 'تنتهي قريباً' : 'Expiring Soon'}
                          color='warning'
                          size='small'
                          variant='tonal'
                        />
                      )}
                    </Box>
                  </TableCell>
                  <TableCell>
                    {cert.fileUrl ? (
                      <Chip
                        label={locale === 'ar' ? 'متاح' : 'Available'}
                        color='success'
                        size='small'
                        variant='tonal'
                      />
                    ) : (
                      <Chip
                        label={locale === 'ar' ? 'بدون ملف' : 'No File'}
                        color='default'
                        size='small'
                        variant='tonal'
                      />
                    )}
                  </TableCell>
                  <TableCell align='center' onClick={e => e.stopPropagation()}>
                    <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
                      {cert.fileUrl && (
                        <PermissionGate permission={PERMISSIONS.TRAINING_CERTIFICATES.VIEW}>
                          <Tooltip title={t.download || (locale === 'ar' ? 'تحميل' : 'Download')}>
                            <IconButton
                              size='small'
                              color='primary'
                              disabled={downloading === cert.id}
                              onClick={() => handleDownload(cert)}
                            >
                              {downloading === cert.id ? (
                                <CircularProgress size={16} />
                              ) : (
                                <i className='ri-download-line' />
                              )}
                            </IconButton>
                          </Tooltip>
                        </PermissionGate>
                      )}
                      <PermissionGate permission={PERMISSIONS.TRAINING_CERTIFICATES.UPLOAD}>
                        <Tooltip title={t.uploadFile || (locale === 'ar' ? 'رفع ملف' : 'Upload file')}>
                          <IconButton size='small' color='secondary' component='label' disabled={uploadingId === cert.id}>
                            {uploadingId === cert.id ? (
                              <CircularProgress size={16} />
                            ) : (
                              <i className='ri-upload-2-line' />
                            )}
                            <input
                              hidden
                              type='file'
                              accept='.pdf,image/*'
                              onChange={e => {
                                const file = e.target.files?.[0]

                                e.currentTarget.value = ''
                                if (file) void handleUpload(cert, file)
                              }}
                            />
                          </IconButton>
                        </Tooltip>
                      </PermissionGate>
                      <PermissionGate permission={PERMISSIONS.TRAINING_CERTIFICATES.DELETE}>
                        <Tooltip title={shared.delete || (locale === 'ar' ? 'حذف' : 'Delete')}>
                          <IconButton size='small' color='error' onClick={() => setDeleteTarget(cert)}>
                            <i className='ri-delete-bin-line' />
                          </IconButton>
                        </Tooltip>
                      </PermissionGate>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <TablePagination
            component='div'
            count={meta.totalCount}
            page={Math.max(0, meta.page - 1)}
            rowsPerPage={listParams.pageSize || 10}
            onPageChange={(_, page) => setListParams(prev => ({ ...prev, page: page + 1 }))}
            onRowsPerPageChange={e =>
              setListParams(prev => ({ ...prev, pageSize: parseInt(e.target.value, 10), page: 1 }))
            }
            labelRowsPerPage={locale === 'ar' ? 'صفوف لكل صفحة' : undefined}
          />
        </Card>
      )}

      <CertificateFormDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} onRefresh={refresh} />

      <DeleteConfirmDialog
        open={!!deleteTarget}
        itemName={
          deleteTarget
            ? deleteTarget.certificateNumber || deleteTarget.employeeName || deleteTarget.programName || deleteTarget.id
            : ''
        }
        deleting={deleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </Box>
  )
}

export default CertificatesList
