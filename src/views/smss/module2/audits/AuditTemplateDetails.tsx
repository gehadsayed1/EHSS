'use client'

import { useCallback, useEffect, useState } from 'react'

import { useParams, useRouter } from 'next/navigation'

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  alpha,
  useTheme
} from '@mui/material'
import { ArrowLeft, ArrowRight, FileText, SquarePen, Tag } from 'lucide-react'

import { useAuditTranslations } from '@/hooks/useAuditTranslations'
import { getAuditTemplateById } from '@/services/operations-safety-services/audits'
import type { AuditTemplateDetailsDTO } from '@/services/operations-safety-services/audits/types'
import { useSSRSafeDate } from '@/utils/dateFormat'
import AuditTemplateForm from './AuditTemplateForm'

const AuditTemplateDetails = () => {
  const theme = useTheme()
  const router = useRouter()
  const params = useParams()
  const t = useAuditTranslations()
  const { formatDate } = useSSRSafeDate()

  const lang = params?.lang
  const langValue = (Array.isArray(lang) ? lang[0] : lang) || 'en'
  const templateId = params?.id as string | undefined
  const isAr = langValue === 'ar'

  const common = (t?.common || {}) as Record<string, string>
  const templatesT = (t?.templates || {}) as Record<string, unknown>
  const tf = (templatesT.templateFindings as Record<string, string>) || {}
  const detailsT = (templatesT.details as Record<string, string>) || {}

  const [template, setTemplate] = useState<AuditTemplateDetailsDTO | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [openEdit, setOpenEdit] = useState(false)

  const loadTemplate = useCallback(async () => {
    if (!templateId) return

    setLoading(true)
    setError(null)

    try {
      const data = await getAuditTemplateById(templateId)

      setTemplate(data)
    } catch {
      setError(detailsT.loadFailed || (isAr ? 'تعذر تحميل تفاصيل النموذج' : 'Failed to load template details'))
      setTemplate(null)
    } finally {
      setLoading(false)
    }
  }, [detailsT.loadFailed, isAr, templateId])

  useEffect(() => {
    loadTemplate()
  }, [loadTemplate])

  const handleBack = () => {
    router.push(`/${langValue}/operations-safety/audits/templates`)
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
        <CircularProgress />
      </Box>
    )
  }

  if (error || !template) {
    return (
      <Box sx={{ p: { xs: 4, md: 6 } }}>
        <Alert severity='error' sx={{ mb: 3 }}>
          {error || (isAr ? 'النموذج غير موجود' : 'Template not found')}
        </Alert>
        <Button variant='outlined' onClick={handleBack} startIcon={isAr ? <ArrowRight size={18} /> : <ArrowLeft size={18} />}>
          {detailsT.backToList || (isAr ? 'العودة للقوالب' : 'Back to templates')}
        </Button>
      </Box>
    )
  }

  const displayName = isAr ? template.nameAr || template.name : template.name || template.nameAr
  const displayDescription = isAr ? template.descriptionAr || template.description : template.description || template.descriptionAr
  const predefinedFindings = template.findings || []

  return (
    <Box sx={{ p: { xs: 4, md: 6 } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
        <IconButton onClick={handleBack} sx={{ border: '1px solid', borderColor: 'divider' }}>
          {isAr ? <ArrowRight size={20} /> : <ArrowLeft size={20} />}
        </IconButton>
        <Box
          sx={{
            width: 48,
            height: 48,
            borderRadius: '12px',
            bgcolor: alpha(theme.palette.primary.main, 0.1),
            color: 'primary.main',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <FileText size={26} />
        </Box>
        <Box sx={{ flex: 1 }}>
          <Typography variant='h5' fontWeight={700}>
            {displayName}
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            {detailsT.subtitle || (isAr ? 'عرض نموذج التدقيق والملاحظات المعرّفة مسبقًا' : 'Audit template & predefined findings')}
          </Typography>
        </Box>
        <Chip
          label={template.isActive ? (templatesT.active as string) || 'Active' : (templatesT['not-active'] as string) || 'Inactive'}
          color={template.isActive ? 'success' : 'default'}
          variant='tonal'
        />
        <Button variant='contained' startIcon={<SquarePen size={18} />} onClick={() => setOpenEdit(true)}>
          {common.edit || (isAr ? 'تعديل' : 'Edit')}
        </Button>
      </Box>

      <Card sx={{ mb: 4, borderRadius: '14px', border: '1px solid', borderColor: 'divider', boxShadow: 'none' }}>
        <CardContent sx={{ p: 4 }}>
          <GridInfo
            isAr={isAr}
            items={[
              {
                icon: Tag,
                label: (templatesT.type as string) || (isAr ? 'نوع التدقيق' : 'Audit type'),
                value: isAr ? template.auditTypeNameAr || template.auditTypeName : template.auditTypeName
              },
              {
                icon: FileText,
                label: detailsT.createdBy || (isAr ? 'أنشئ بواسطة' : 'Created by'),
                value: template.createdByName || '—'
              },
              {
                icon: FileText,
                label: (templatesT['created-at'] as string) || (isAr ? 'تاريخ الإنشاء' : 'Created at'),
                value: formatDate(new Date(template.createdAt), isAr ? 'ar-EG' : 'en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })
              }
            ]}
          />
          {displayDescription && (
            <Box sx={{ mt: 3 }}>
              <Typography variant='subtitle2' color='text.secondary' fontWeight={600} gutterBottom>
                {isAr ? 'الوصف' : 'Description'}
              </Typography>
              <Typography variant='body1' dir={isAr ? 'rtl' : 'ltr'}>
                {displayDescription}
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>

      <Card sx={{ borderRadius: '14px', border: '1px solid', borderColor: 'divider', boxShadow: 'none' }}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant='h6' fontWeight={700} gutterBottom>
            {tf.sectionTitle || (isAr ? 'ملاحظات معرّفة مسبقًا' : 'Predefined Findings')}
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
            {tf.sectionSubtitle ||
              (isAr
                ? 'مكتبة مخالفات وتوصيات قابلة لإعادة الاستخدام — ليست ملاحظات تنفيذ'
                : 'Reusable issues and recommendations — not runtime audit findings')}
          </Typography>

          {predefinedFindings.length === 0 ? (
            <Paper variant='outlined' sx={{ p: 4, borderStyle: 'dashed', textAlign: 'center' }}>
              <Typography color='text.secondary'>
                {tf.empty || (isAr ? 'لا توجد ملاحظات معرّفة في هذا النموذج' : 'No predefined findings in this template')}
              </Typography>
            </Paper>
          ) : (
            <TableContainer component={Paper} variant='outlined'>
              <Table size='small'>
                <TableHead>
                  <TableRow>
                    <TableCell>{tf.issueLabel || (isAr ? 'المخالفة' : 'Issue')}</TableCell>
                    <TableCell>{tf.recommendationLabel || (isAr ? 'التوصية' : 'Recommendation')}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {predefinedFindings.map((item, index) => (
                    <TableRow key={item.id || index}>
                      <TableCell>
                        <Typography variant='body2' fontWeight={600}>
                          {isAr ? item.findingAr || item.finding : item.finding}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant='body2' color='text.secondary'>
                          {isAr ? item.recommendationAr || item.recommendation : item.recommendation}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      <AuditTemplateForm
        open={openEdit}
        setOpen={setOpenEdit}
        mode='edit'
        initialData={template}
        onSuccess={() => {
          loadTemplate()
          setOpenEdit(false)
        }}
      />
    </Box>
  )
}

type GridInfoProps = {
  isAr: boolean
  items: { icon: typeof FileText; label?: string; value?: string | null }[]
}

const GridInfo = ({ isAr, items }: GridInfoProps) => (
  <Box
    sx={{
      display: 'grid',
      gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
      gap: 2
    }}
  >
    {items.map((item, index) => (
      <Box
        key={index}
        sx={{
          p: 2,
          borderRadius: '12px',
          border: '1px solid',
          borderColor: 'divider',
          display: 'flex',
          gap: 2,
          alignItems: 'flex-start'
        }}
      >
        <item.icon size={20} className='text-primary' />
        <Box>
          <Typography variant='caption' color='text.secondary' fontWeight={600}>
            {item.label}
          </Typography>
          <Typography variant='body2' fontWeight={700} dir={isAr ? 'rtl' : 'ltr'}>
            {item.value || '—'}
          </Typography>
        </Box>
      </Box>
    ))}
  </Box>
)

export default AuditTemplateDetails
