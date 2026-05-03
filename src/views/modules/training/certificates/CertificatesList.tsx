'use client'

import { useCallback, useEffect, useState } from 'react'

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
  TableRow,
  TextField,
  Tooltip,
  Typography
} from '@mui/material'
import { toast } from 'react-hot-toast'

import { useDictionary } from '@/contexts/DictionaryContext'
import DeleteConfirmDialog from '@/components/dialogs/DeleteConfirmDialog'
import {
  deleteCertificate,
  downloadCertificate,
  getCertificates,
  getExpiringCertificates,
  type TrainingCertificate
} from '@/services/training/certificates'

import CertificateFormDrawer from './CertificateFormDrawer'

const CertificatesList = () => {
  const params = useParams()
  const locale = params.lang as string
  const router = useRouter()
  const dictionary = useDictionary()
  const t = (dictionary as any)?.training?.certificates || {}
  const shared = (dictionary as any)?.shared || {}

  const [rows, setRows] = useState<TrainingCertificate[]>([])
  const [expiring, setExpiring] = useState<TrainingCertificate[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<TrainingCertificate | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [downloading, setDownloading] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      setLoading(true)
      const [all, exp] = await Promise.all([getCertificates(), getExpiringCertificates(30)])

      setRows(all)
      setExpiring(exp)
    } catch (e) {
      console.error(e)
      toast.error(shared.messages?.error || 'Failed to load certificates')
    } finally {
      setLoading(false)
    }
  }, [shared.messages?.error])

  useEffect(() => {
    load()
  }, [load])

  const filtered = rows.filter(r => {
    const q = search.toLowerCase()


return (
      !q ||
      r.employeeName?.toLowerCase().includes(q) ||
      r.programName?.toLowerCase().includes(q) ||
      r.certificateNumber?.toLowerCase().includes(q)
    )
  })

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
    } catch (e) {
      console.error(e)
      toast.error(shared.messages?.error || 'Download failed')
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
      await load()
    } catch (e) {
      console.error(e)
      toast.error(shared.deleteFailed || 'Failed to delete')
    } finally {
      setDeleting(false)
    }
  }

  const formatDate = (iso?: string) => {
    if (!iso) return '—'

return new Date(iso).toLocaleDateString(locale === 'ar' ? 'ar-EG' : undefined)
  }

  const isExpiringSoon = (cert: TrainingCertificate) =>
    expiring.some(e => e.id === cert.id)

  const pageTitle =
    t.pageHeading ||
    t.subtitle ||
    (locale === 'ar' ? 'إصدار وإدارة شهادات إتمام التدريب' : 'Issue and manage training completion certificates')

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
      {/* Header — عنوان رئيسي مع أيقونة */}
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
          <Typography variant='h4' fontWeight={800} sx={{ letterSpacing: locale === 'ar' ? 0 : '-0.02em', lineHeight: 1.25 }}>
            {pageTitle}
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 0.5 }}>
            {t.title || (locale === 'ar' ? 'الشهادات التدريبية' : 'Training Certificates')}
          </Typography>
        </Box>
      </Box>

      {/* Expiring soon banner */}
      {expiring.length > 0 && (
        <Card variant='outlined' sx={{ borderColor: 'warning.main', bgcolor: 'warning.lighterOpacity', mb: 3 }}>
          <CardContent sx={{ py: 2, display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <i className='ri-time-line' style={{ color: 'var(--mui-palette-warning-main)', fontSize: 22 }} />
            <Typography variant='body2' fontWeight={600} color='warning.dark'>
              {locale === 'ar'
                ? `${expiring.length} شهادة ستنتهي خلال 30 يوماً`
                : `${expiring.length} certificate${expiring.length > 1 ? 's' : ''} expiring within 30 days`}
            </Typography>
          </CardContent>
        </Card>
      )}

      {/* شريط البحث + زر الإصدار — نفس تخطيط صفحة الجلسات */}
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 3,
          mb: 6
        }}
      >
        <TextField
          size='small'
          placeholder={(shared.Search || (locale === 'ar' ? 'بحث' : 'Search')) + '...'}
          value={search}
          onChange={e => setSearch(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position='start'>
                <i className='ri-search-line' style={{ color: 'var(--mui-palette-primary-main)', fontSize: 20, marginBottom: '4px' }} />
              </InputAdornment>
            )
          }}
          sx={{
            minWidth: { xs: '100%', sm: 220 },
            flex: { xs: '1 1 100%', sm: '0 1 auto' },
            '& .MuiOutlinedInput-root': {
              borderRadius: '8px',
              bgcolor: 'action.hover'
            }
          }}
        />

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
          {t.issue || (locale === 'ar' ? 'إصدار شهادة' : 'Issue Certificate')}
        </Button>
      </Box>

      {/* Table */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : filtered.length === 0 ? (
        <Card variant='outlined'>
          <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 8, gap: 2 }}>
            <i className='ri-award-line' style={{ fontSize: 48, opacity: 0.3 }} />
            <Typography color='text.secondary'>
              {search
                ? (locale === 'ar' ? 'لا توجد نتائج' : 'No results found')
                : (t.empty || (locale === 'ar' ? 'لا توجد شهادات حتى الآن' : 'No certificates yet'))}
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
                <TableCell align='right'>{shared.actions || (locale === 'ar' ? 'إجراءات' : 'Actions')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filtered.map(cert => (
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
                      <Chip label={locale === 'ar' ? 'متاح' : 'Available'} color='success' size='small' variant='tonal' />
                    ) : (
                      <Chip label={locale === 'ar' ? 'بدون ملف' : 'No File'} color='default' size='small' variant='tonal' />
                    )}
                  </TableCell>
                  <TableCell align='right' onClick={e => e.stopPropagation()}>
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 0.5 }}>
                      {cert.fileUrl && (
                        <Tooltip title={t.download || (locale === 'ar' ? 'تحميل' : 'Download')}>
                          <IconButton
                            size='small'
                            color='primary'
                            disabled={downloading === cert.id}
                            onClick={() => handleDownload(cert)}
                          >
                            {downloading === cert.id ? <CircularProgress size={16} /> : <i className='ri-download-line' />}
                          </IconButton>
                        </Tooltip>
                      )}
                      <Tooltip title={shared.delete || (locale === 'ar' ? 'حذف' : 'Delete')}>
                        <IconButton size='small' color='error' onClick={() => setDeleteTarget(cert)}>
                          <i className='ri-delete-bin-line' />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      <CertificateFormDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} onRefresh={load} />

      <DeleteConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title={t.deleteTitle || (locale === 'ar' ? 'حذف الشهادة' : 'Delete Certificate')}
        description={t.deleteDesc || (locale === 'ar' ? 'هل أنت متأكد من حذف هذه الشهادة؟' : 'Are you sure you want to delete this certificate?')}
      />
    </Box>
  )
}

export default CertificatesList
