'use client'

import { useMemo, useState, useCallback, useEffect } from 'react'

import { useParams } from 'next/navigation'

import { useSelector } from 'react-redux'

import {
  Box,
  Typography,
  Chip,
  Card,
  CardContent,
  Grid,
  Stack,
  Button,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControlLabel,
  Switch,
  IconButton,
  CircularProgress
} from '@mui/material'
import { alpha, useTheme } from '@mui/material/styles'
import {
  InspectionPanel,
  Form,
  MapPin,
  Building2,
  User,
  Info,
  Calendar,
  PenLine,
  ChevronDown,
  Edit3,
  CheckCircle2,
  XCircle,
  Image as ImageIcon,
  Trash2,
  ListChecks
} from 'lucide-react'

import { useInspectionTranslations } from '@/hooks/useInspectionTranslations'
import { useLocale } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import { useInspectionDetail } from './InspectionDetailContext'
import type {
  InspectionDataType,
  InspectionResult,
  InspectionChecklistItem
} from '@/services/operations-safety-services/inspections'
import {
  updateInspectionResult,
  getInspectionChecklistItems,
  getInspectionTemplate
} from '@/services/operations-safety-services/inspections'
import { selectCurrentUser } from '@/redux-store/slices/userSlice'
import { useToast } from '../useToast'

const InfoItem = ({
  icon,
  label,
  value
}: {
  icon: React.ReactNode
  label: string
  value: string | React.ReactNode
}) => (
  <Grid size={{ xs: 12, sm: 6, md: 4 }}>
    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
      <Box sx={{ color: 'primary.main', mt: 0.5 }}>{icon}</Box>
      <Box sx={{ flex: 1 }}>
        <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mb: 0.5 }}>
          {label}
        </Typography>
        <Typography variant='body2' color='text.primary' component='div'>
          {value}
        </Typography>
      </Box>
    </Box>
  </Grid>
)

const parseSig = (v: string | null | undefined): string | null => {
  if (!v) return null
  let result: string

  try {
    result = JSON.parse(v)
  } catch {
    result = v
  }

  return result.startsWith('data:image/') ? result : null
}

const InspectionDetailContent = () => {
  const { locale } = useParams()
  const { lang } = useParams()
  const isAr = lang === 'ar'
  const theme = useTheme()

  const t = useInspectionTranslations()
  const { showToast, ToastElement } = useToast()

  const { inspection, departments, templates, inspectionTypes, updateInspectionData } = useInspectionDetail()
  const user = useSelector(selectCurrentUser)
  const userRoles = user?.user?.roles ?? user?.roles ?? []
  const isAdmin = userRoles.includes('Admin')
  const isSafetyManager = userRoles.includes('SafetyManager')
  const isInspector = userRoles.includes('Inspector')
  const canEdit = isAdmin || isSafetyManager || isInspector

  // Edit result dialog state
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [editingResult, setEditingResult] = useState<InspectionResult | null>(null)
  const [editForm, setEditForm] = useState<{
    isCompliant: boolean
    note: string
    noteAr: string
    value: string
    imageUrl: string
  }>({ isCompliant: true, note: '', noteAr: '', value: '', imageUrl: '' })
  const [saving, setSaving] = useState(false)
  const [questions, setQuestions] = useState<InspectionChecklistItem[]>([])

  // Load checklist items for question text resolution
  useEffect(() => {
    if (!inspection?.templateId) return
    getInspectionTemplate(inspection.templateId)
      .then(template => {
        if (template?.checklistId) {
          getInspectionChecklistItems(template.checklistId)
            .then(setQuestions)
            .catch(() => {})
        }
      })
      .catch(() => {})
  }, [inspection?.templateId])

  const questionMap = useMemo(() => new Map(questions.map(q => [q.id, q])), [questions])

  // Build lookup maps for locale-aware name resolution (same as risk module)
  const deptMap = useMemo(() => new Map(departments.map(d => [d.id, d])), [departments])
  const templateMap = useMemo(() => new Map(templates.map(t => [t.id, t])), [templates])
  const inspectionTypeMap = useMemo(() => new Map(inspectionTypes.map(t => [t.id.toString(), t])), [inspectionTypes])

  const resolveName = (
    id: string | null | undefined,
    fallback: string | null | undefined,
    map: Map<string, { name: string; nameAr?: string }>
  ) => {
    if (id) {
      const entry = map.get(id)

      if (entry) {
        return isAr ? entry.nameAr || entry.name : entry.name
      }
    }

    return fallback ?? t?.common?.notSpecified ?? '—'
  }

  // Arabic-only detection function (same as risk module)
  const isArabicOnly = (s: string | null | undefined) => !!s && /[\u0600-\u06FF]/.test(s) && !/[A-Za-z]/.test(s)

  // Template name resolution using both templates and inspection types
  const resolveTemplateName = (templateId: string | null, fallbackName: string | null) => {
    if (!templateId) return fallbackName ?? '—'

    // First try to find in templates
    const template = templateMap.get(templateId)

    if (template) {
      return isAr ? template.nameAr || template.name : template.name
    }

    // Fallback to inspection types if template not found
    const inspectionType = inspectionTypeMap.get(templateId)

    if (inspectionType) {
      return isAr ? inspectionType.nameAr || inspectionType.name : inspectionType.name
    }

    // Final fallback
    return fallbackName ?? '—'
  }

  const resolveChecklistName = () => {
    const templateId = inspection?.templateId
    if (!templateId) return '—'

    const template = templateMap.get(templateId)

    if (!template) return '—'

    return isAr ? template.checklistNameAr || template.checklistName : template.checklistName
  }

  const handleOpenEdit = (result: InspectionResult) => {
    setEditingResult(result)
    setEditForm({
      isCompliant: result.isCompliant,
      note: result.note || '',
      noteAr: result.noteAr || '',
      value: result.value || '',
      imageUrl: result.imageUrl || ''
    })
    setEditDialogOpen(true)
  }

  const handleSaveResult = async () => {
    if (!editingResult || !inspection) return
    setSaving(true)
    try {
      const updated = await updateInspectionResult(editingResult.id, {
        isCompliant: editForm.isCompliant,
        note: editForm.note,
        noteAr: editForm.noteAr,
        value: editForm.value,
        imageUrl: editForm.imageUrl
      })
      updateInspectionData({
        ...inspection,
        results: inspection.results.map(r => (r.id === updated.id ? updated : r))
      })
      showToast(t?.messages?.saved ?? 'Result updated successfully', 'success')
      setEditDialogOpen(false)
    } catch {
      showToast(t?.messages?.actionFailed ?? 'Failed to update result', 'error')
    } finally {
      setSaving(false)
    }
  }

  if (!inspection) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <Typography>{t?.detail?.loading ?? 'Loading...'}</Typography>
      </Box>
    )
  }

  const results = inspection.results || []
  const compliantCount = results.filter(r => r.isCompliant).length
  const nonCompliantCount = results.filter(r => !r.isCompliant).length

  return (
    <>
      <Card>
        <CardContent>
          <Stack spacing={4}>
            <Typography variant='h6' fontWeight={600}>
              {t?.detail?.tabs?.overview || 'Overview'}
            </Typography>

            <Box sx={{ px: 3, py: 5, bgcolor: 'background.paper' }}>
              <Grid container spacing={4}>
                <InfoItem
                  icon={<Form size={20} />}
                  label={t?.table?.fields?.type || 'Type'}
                  value={resolveTemplateName(inspection.templateId, inspection.templateName)}
                />
                <InfoItem
                  icon={<ListChecks size={20} />}
                  label={t?.detail?.execution?.template || 'Checklist'}
                  value={resolveChecklistName()}
                />
                <InfoItem
                  icon={<MapPin size={20} />}
                  label={t?.table?.fields?.location || 'Location'}
                  value={(() => {
                    // Prioritize Arabic name from API when in Arabic locale
                    let locationValue = isAr ? inspection.locationAr || inspection.location : inspection.location

                    // Hide Arabic-only text on English locale (same as risk module)
                    if (!isAr && isArabicOnly(locationValue)) {
                      return t?.common?.notSpecified ?? '—'
                    }

                    return locationValue || (t?.common?.notSpecified ?? '—')
                  })()}
                />
                <InfoItem
                  icon={<Building2 size={20} />}
                  label={t?.table?.fields?.department || 'Department'}
                  value={(() => {
                    // First try to resolve from lookup maps
                    if (inspection.departmentId) {
                      const dept = deptMap.get(inspection.departmentId)

                      if (dept) {
                        return isAr ? dept.nameAr || dept.name : dept.name
                      }
                    }

                    // Fallback to API data with proper locale handling
                    if (isAr && inspection.departmentNameAr) {
                      return inspection.departmentNameAr
                    }

                    // Use English API name, but hide Arabic-only text on English locale
                    let fallbackName = inspection.departmentName

                    if (!isAr && isArabicOnly(fallbackName)) {
                      return t?.common?.notSpecified ?? '—'
                    }

                    return fallbackName || (t?.common?.notSpecified ?? '—')
                  })()}
                />
                <InfoItem
                  icon={<User size={20} />}
                  label={t?.table?.fields?.inspector || 'Inspector'}
                  value={isAr && inspection.inspectorNameAr ? inspection.inspectorNameAr : inspection.inspectorName}
                />
                <InfoItem
                  icon={<Calendar size={20} />}
                  label={t?.table?.fields?.date || 'Date'}
                  value={new Date(inspection.scheduledDate).toLocaleString(isAr ? 'ar-EG' : 'en-EG', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: true
                  })}
                />
                <InfoItem
                  icon={<Info size={20} />}
                  label={t?.form?.fields?.status || 'Status'}
                  value={isAr && inspection.statusNameAr ? inspection.statusNameAr : inspection.statusName}
                />
                <InfoItem
                  icon={<PenLine size={20} />}
                  label={t?.detail?.signature ?? 'Inspector Signature'}
                  value={
                    inspection.isInspectorSigned && parseSig(inspection.inspectorSignature) ? (
                      <Box
                        sx={{
                          p: 1,
                          borderRadius: 1.5,
                          bgcolor: '#fff',
                          border: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
                          lineHeight: 0,
                          overflow: 'hidden',
                          display: 'inline-block'
                        }}
                      >
                        <img
                          src={parseSig(inspection.inspectorSignature) ?? undefined}
                          alt='signature'
                          style={{
                            maxWidth: '100%',
                            height: 'auto',
                            maxHeight: 56,
                            display: 'block'
                          }}
                        />
                      </Box>
                    ) : (
                      <Typography variant='body2' color='text.secondary' component='span'>
                        {t?.detail?.notSigned ?? 'Not signed'}
                      </Typography>
                    )
                  }
                />
              </Grid>
            </Box>

            {/* Results section */}
            {results.length > 0 && (
              <Accordion
                elevation={0}
                sx={{
                  border: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
                  borderRadius: '12px !important',
                  '&:before': { display: 'none' }
                }}
              >
                <AccordionSummary expandIcon={<ChevronDown size={20} />}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Typography variant='subtitle1' fontWeight={600}>
                      {t?.detail?.inspectionResults ?? 'Inspection Results'}
                    </Typography>
                    <Chip label={`${results.length}`} size='small' color='default' />
                    <Chip
                      label={`${compliantCount} ${t?.findings?.status?.compliant ?? 'Compliant'}`}
                      size='small'
                      color='success'
                      variant='outlined'
                    />
                    <Chip
                      label={`${nonCompliantCount} ${t?.findings?.status?.notCompliant ?? 'Non-Compliant'}`}
                      size='small'
                      color='error'
                      variant='outlined'
                    />
                  </Box>
                </AccordionSummary>
                <AccordionDetails sx={{ px: 3, pb: 3 }}>
                  <Stack spacing={2}>
                    {results.map((result, index) => (
                      <Card
                        key={result.id}
                        variant='outlined'
                        sx={{
                          borderColor: result.isCompliant
                            ? alpha(theme.palette.success.main, 0.3)
                            : alpha(theme.palette.error.main, 0.3),
                          borderRadius: '8px'
                        }}
                      >
                        <CardContent sx={{ py: 2, '&:last-child': { pb: 2 } }}>
                          <Grid container spacing={2} alignItems='center'>
                            <Grid size={{ xs: 12, sm: 5 }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Typography
                                  variant='body2'
                                  fontWeight={600}
                                  color='text.secondary'
                                  sx={{ minWidth: 24 }}
                                >
                                  {index + 1}.
                                </Typography>
                                <Box>
                                  <Typography variant='body2' fontWeight={600}>
                                    {(() => {
                                      const q = questionMap.get(result.inspectionItemId)
                                      return q ? (isAr ? q.textAr || q.text : q.text) : result.inspectionItemId
                                    })()}
                                  </Typography>
                                  <Chip
                                    label={
                                      result.isCompliant
                                        ? (t?.findings?.status?.compliant ?? 'Compliant')
                                        : (t?.findings?.status?.notCompliant ?? 'Non-Compliant')
                                    }
                                    size='small'
                                    color={result.isCompliant ? 'success' : 'error'}
                                    variant='tonal'
                                    icon={result.isCompliant ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                                    sx={{ mt: 0.5, fontWeight: 600 }}
                                  />
                                </Box>
                              </Box>
                            </Grid>
                            <Grid size={{ xs: 12, sm: 5 }}>
                              <Typography variant='caption' color='text.secondary' display='block'>
                                {t?.findings?.notes || 'Notes'}
                              </Typography>
                              <Typography variant='body2'>
                                {isAr ? result.noteAr || result.note || '—' : result.note || result.noteAr || '—'}
                              </Typography>
                              {result.imageUrl && (
                                <Box
                                  component='img'
                                  src={result.imageUrl}
                                  alt='result'
                                  sx={{ mt: 1, width: 80, height: 60, objectFit: 'cover', borderRadius: 1 }}
                                />
                              )}
                            </Grid>
                            <Grid size={{ xs: 12, sm: 2 }} sx={{ textAlign: 'right' }}>
                              {canEdit && (
                                <IconButton
                                  size='small'
                                  color='primary'
                                  onClick={() => handleOpenEdit(result)}
                                  sx={{ border: `1px solid ${alpha(theme.palette.primary.main, 0.3)}` }}
                                >
                                  <Edit3 size={16} />
                                </IconButton>
                              )}
                            </Grid>
                          </Grid>
                        </CardContent>
                      </Card>
                    ))}
                  </Stack>
                </AccordionDetails>
              </Accordion>
            )}
          </Stack>
        </CardContent>
      </Card>

      {/* Edit Result Dialog */}
      <Dialog open={editDialogOpen} onClose={() => !saving && setEditDialogOpen(false)} maxWidth='sm' fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>{t?.detail?.editResult ?? 'Edit Inspection Result'}</DialogTitle>
        <DialogContent dividers sx={{ py: 3 }}>
          <Stack spacing={3}>
            <FormControlLabel
              control={
                <Switch
                  checked={editForm.isCompliant}
                  onChange={e => setEditForm(p => ({ ...p, isCompliant: e.target.checked }))}
                  color={editForm.isCompliant ? 'success' : 'error'}
                />
              }
              label={
                editForm.isCompliant
                  ? (t?.findings?.status?.compliant ?? 'Compliant')
                  : (t?.findings?.status?.notCompliant ?? 'Non-Compliant')
              }
            />
            <TextField
              fullWidth
              multiline
              rows={2}
              label={t?.findings?.fields?.descriptionAr || 'Note (Arabic)'}
              value={editForm.noteAr}
              onChange={e => setEditForm(p => ({ ...p, noteAr: e.target.value }))}
            />
            <TextField
              fullWidth
              multiline
              rows={2}
              label={t?.findings?.fields?.description || 'Note (English)'}
              value={editForm.note}
              onChange={e => setEditForm(p => ({ ...p, note: e.target.value }))}
            />
            <TextField
              fullWidth
              label={t?.detail?.imageUrl ?? 'Image URL'}
              value={editForm.imageUrl}
              onChange={e => setEditForm(p => ({ ...p, imageUrl: e.target.value }))}
              size='small'
            />
            {editForm.imageUrl && (
              <Box
                component='img'
                src={editForm.imageUrl}
                alt='preview'
                sx={{
                  width: 120,
                  height: 90,
                  objectFit: 'cover',
                  borderRadius: 1,
                  border: '1px solid',
                  borderColor: 'divider'
                }}
              />
            )}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setEditDialogOpen(false)} disabled={saving}>
            {t?.common?.cancel ?? 'Cancel'}
          </Button>
          <Button
            variant='contained'
            onClick={handleSaveResult}
            disabled={saving}
            startIcon={saving ? <CircularProgress size={16} /> : <CheckCircle2 size={16} />}
          >
            {saving ? (t?.common?.saving ?? 'Saving...') : (t?.common?.save ?? 'Save')}
          </Button>
        </DialogActions>
      </Dialog>

      {ToastElement}
    </>
  )
}

export default InspectionDetailContent
