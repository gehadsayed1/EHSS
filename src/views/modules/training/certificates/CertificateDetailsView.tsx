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
  Divider,
  Grid,
  IconButton,
  Typography
} from '@mui/material'
import { toast } from 'react-hot-toast'

import Link from '@/components/Link'
import ExportButton from '@/components/shared/ExportButton'
import { useDictionary } from '@/contexts/DictionaryContext'
import DeleteConfirmDialog from '@/components/dialogs/DeleteConfirmDialog'
import {
  deleteCertificate,
  downloadCertificate,
  getCertificateById,
  type TrainingCertificate
} from '@/services/training/certificates'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

const CertificateDetailsView = () => {
  const params = useParams()
  const locale = params.lang as string
  const id = params.id as string
  const router = useRouter()
  const dictionary = useDictionary()
  const t = (dictionary as any)?.training?.certificates || {}
  const shared = (dictionary as any)?.shared || {}

  const [cert, setCert] = useState<TrainingCertificate | null>(null)
  const [loading, setLoading] = useState(true)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [downloading, setDownloading] = useState(false)

  const load = useCallback(async () => {
    try {
      setLoading(true)
      const data = await getCertificateById(id)

      setCert(data)
    } catch (e) {
      console.error(e)
      toast.error(shared.messages?.error || 'Failed to load')
    } finally {
      setLoading(false)
    }
  }, [id, shared.messages?.error])

  useEffect(() => { load() }, [load])

  const handleDownload = async () => {
    if (!cert) return

    try {
      setDownloading(true)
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
      setDownloading(false)
    }
  }

  const handleDelete = async () => {
    if (!cert) return

    try {
      setDeleting(true)
      await deleteCertificate(cert.id)
      toast.success(shared.deleteSuccess || 'Deleted')
      router.push(`/${locale}/training/certificates`)
    } catch (e) {
      console.error(e)
      toast.error(shared.deleteFailed || 'Failed to delete')
    } finally {
      setDeleting(false)
    }
  }

  const formatDate = (iso?: string) => {
    if (!iso) return '—'

return new Date(iso).toLocaleDateString(locale === 'ar' ? 'ar-EG' : undefined, {
      year: 'numeric', month: 'long', day: 'numeric'
    })
  }

  const isExpired = cert?.expiryDate ? new Date(cert.expiryDate) < new Date() : false

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    )
  }

  if (!cert) {
    return (
      <Box sx={{ py: 8, textAlign: 'center' }}>
        <Typography color='error' fontWeight={600}>
          {t.notFound || (locale === 'ar' ? 'الشهادة غير موجودة' : 'Certificate not found')}
        </Typography>
        <Button component={Link} href={`/${locale}/training/certificates`} sx={{ mt: 2 }}>
          {t.backToList || (locale === 'ar' ? 'العودة للقائمة' : 'Back to list')}
        </Button>
      </Box>
    )
  }

  const DetailRow = ({ label, value }: { label: string; value: React.ReactNode }) => (
    <Grid size={{ xs: 12, sm: 6 }}>
      <Typography variant='caption' color='text.secondary' fontWeight={700} display='block'>
        {label}
      </Typography>
      <Typography fontWeight={600} sx={{ mt: 0.25 }}>{value}</Typography>
    </Grid>
  )

  const certificateExportColumns = [
    { key: '_section', label: 'Section', width: 15 },
    { key: 'certificateNumber', label: 'Certificate #', width: 18 },
    { key: 'employeeName', label: 'Employee', width: 22 },
    { key: 'programName', label: 'Program', width: 22 },
    { key: 'issueDate', label: 'Issue Date', width: 16, format: 'date' as const },
    { key: 'expiryDate', label: 'Expiry Date', width: 16, format: 'date' as const },
    { key: (row: any) => row.isExpired ? 'Expired' : 'Valid', label: 'Status', width: 12 }
  ]

  const fetchCertificateExport = async () => {
    if (!cert) return []
    return [{ _section: 'Overview', ...cert }]
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Back + Header */}
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, flexWrap: 'wrap' }}>
        <IconButton
          component={Link}
          href={`/${locale}/training/certificates`}
          sx={{ bgcolor: 'action.hover', border: '1px solid', borderColor: 'divider' }}
        >
          <i className='ri-arrow-left-line' />
        </IconButton>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography variant='overline' color='text.secondary' fontWeight={700} letterSpacing={1}>
            {t.certificateDetails || (locale === 'ar' ? 'تفاصيل الشهادة' : 'Certificate Details')}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap', mt: 0.5 }}>
            <Typography variant='h4' fontWeight={800}>
              {cert.certificateNumber || cert.id}
            </Typography>
            {isExpired ? (
              <Chip label={locale === 'ar' ? 'منتهية' : 'Expired'} color='error' variant='tonal' sx={{ fontWeight: 700 }} />
            ) : (
              <Chip label={locale === 'ar' ? 'سارية' : 'Valid'} color='success' variant='tonal' sx={{ fontWeight: 700 }} />
            )}
          </Box>
        </Box>
      </Box>

      {/* Actions */}
      <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
        <ExportButton
          fetcher={fetchCertificateExport}
          columns={certificateExportColumns}
          filename={`training-certificate-${cert?.certificateNumber ?? id}-details`}
          sheetName='Certificate Details'
          title={`Training Certificate ${cert?.certificateNumber ?? ''} - Details`}
          langValue={locale as string}
          iconOnly
          buttonLabel='Excel'
        />
        <PermissionGate permission={PERMISSIONS.TRAINING_CERTIFICATES.VIEW}>
          <Button
            variant='contained'
            startIcon={downloading ? <CircularProgress size={18} color='inherit' /> : <i className='ri-download-line' />}
            disabled={downloading}
            onClick={handleDownload}
          >
            {t.download || (locale === 'ar' ? 'تحميل الشهادة' : 'Download Certificate')}
          </Button>
        </PermissionGate>
        <PermissionGate permission={PERMISSIONS.TRAINING_CERTIFICATES.DELETE}>
          <Button
            variant='outlined'
            color='error'
            startIcon={<i className='ri-delete-bin-line' />}
            onClick={() => setDeleteOpen(true)}
          >
            {shared.delete || (locale === 'ar' ? 'حذف' : 'Delete')}
          </Button>
        </PermissionGate>
      </Box>

      <Divider />

      {/* Details Card */}
      <Card variant='outlined'>
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Grid container spacing={3}>
            <DetailRow
              label={t.employee || (locale === 'ar' ? 'الموظف' : 'Employee')}
              value={cert.employeeName?.trim() || '—'}
            />
            <DetailRow
              label={t.program || (locale === 'ar' ? 'البرنامج' : 'Program')}
              value={cert.programName?.trim() || '—'}
            />
            <DetailRow label={t.issueDate || (locale === 'ar' ? 'تاريخ الإصدار' : 'Issue Date')} value={formatDate(cert.issueDate)} />
            <DetailRow
              label={t.expiryDate || (locale === 'ar' ? 'تاريخ الانتهاء' : 'Expiry Date')}
              value={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {formatDate(cert.expiryDate)}
                  {isExpired && <Chip label={locale === 'ar' ? 'منتهية' : 'Expired'} color='error' size='small' />}
                </Box>
              }
            />
            <DetailRow label={t.issuedBy || (locale === 'ar' ? 'أُصدرت بواسطة' : 'Issued By')} value={cert.issuedByName || '—'} />
            <DetailRow
              label={t.file || (locale === 'ar' ? 'الملف' : 'File')}
              value={
                cert.fileUrl ? (
                  <Chip label={cert.fileName || (locale === 'ar' ? 'ملف متاح' : 'File available')} color='success' size='small' variant='tonal' />
                ) : (
                  <Chip label={locale === 'ar' ? 'لا يوجد ملف' : 'No file'} color='default' size='small' variant='tonal' />
                )
              }
            />
            {cert.notes && (
              <Grid size={{ xs: 12 }}>
                <Typography variant='caption' color='text.secondary' fontWeight={700} display='block'>
                  {shared.notes || (locale === 'ar' ? 'ملاحظات' : 'Notes')}
                </Typography>
                <Typography sx={{ mt: 0.25 }}>{cert.notes}</Typography>
              </Grid>
            )}
          </Grid>
        </CardContent>
      </Card>

      <DeleteConfirmDialog
        open={deleteOpen}
        itemName={cert.certificateNumber || cert.employeeName || cert.id}
        deleting={deleting}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
      />
    </Box>
  )
}

export default CertificateDetailsView
