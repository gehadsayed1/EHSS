'use client'

import { useState, useEffect } from 'react'
import {
  Button,
  Dialog,
  DialogContent,
  DialogActions,
  TextField,
  Box,
  Typography,
  Alert,
  CircularProgress,
  Autocomplete,
  Chip,
  Paper
} from '@mui/material'
import { useTheme, alpha } from '@mui/material/styles'
import { useParams, useRouter } from 'next/navigation'
import { useEvacuationTranslations } from '@/hooks/useEvacuationTranslations'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import type { EvacuationTemplateDto } from '../types/evacuation-contracts'

const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px',
    '& fieldset': { borderColor: 'divider', borderWidth: '1.5px' },
    '&:hover fieldset': { borderColor: 'error.light' },
    '&.Mui-focused fieldset': { borderColor: 'error.main', borderWidth: '2px' }
  },
  '& .MuiInputLabel-root': { fontSize: '0.875rem' },
  '& .MuiOutlinedInput-input': { fontSize: '0.875rem' }
}

// ─── Component ────────────────────────────────────────────────────────────────

interface TriggerEmergencyButtonProps {
  onSuccess?: () => void
}

const TriggerEmergencyButton = ({ onSuccess }: TriggerEmergencyButtonProps) => {
  const { lang } = useParams() as { lang: 'ar' | 'en' }
  const isAr = lang === 'ar'
  const router = useRouter()
  const theme = useTheme()
  const t = useEvacuationTranslations()

  const [open, setOpen] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState<EvacuationTemplateDto | null>(null)
  const [templates, setTemplates] = useState<EvacuationTemplateDto[]>([])
  const [templatesLoading, setTemplatesLoading] = useState(false)
  const [templateError, setTemplateError] = useState('')
  const [location, setLocation] = useState('')
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  // Fetch active templates when dialog opens
  useEffect(() => {
    if (!open) return
    setTemplatesLoading(true)
    import('@/libs/axios').then(({ default: ax }) =>
      ax
        .get(ENDPOINT_PATHS.evacuation.templates.active)
        .then(res => {
          const raw = res.data
          setTemplates(Array.isArray(raw) ? raw : (raw?.items ?? []))
        })
        .catch(() => {})
        .finally(() => setTemplatesLoading(false))
    )
  }, [open])

  const handleOpen = () => {
    setSelectedTemplate(null)
    setTemplates([])
    setTemplateError('')
    setLocation('')
    setDescription('')
    setError('')
    setOpen(true)
  }

  const handleClose = () => {
    if (!submitting) setOpen(false)
  }

  const handleTemplateSelect = (template: EvacuationTemplateDto | null) => {
    setSelectedTemplate(template)
    setTemplateError('')
    if (template) {
      // Auto-fill description from template emergency type
      const desc = isAr ? template.emergencyTypeAr || template.emergencyType : template.emergencyType
      setDescription(desc)
    } else {
      setDescription('')
    }
  }

  const handleTrigger = async () => {
    if (!selectedTemplate) {
      setTemplateError(isAr ? 'يجب اختيار قالب الطوارئ' : 'Emergency template is required')
      return
    }
    if (!location.trim()) {
      setError(isAr ? 'الموقع مطلوب' : 'Location is required')
      return
    }
    if (!description.trim()) {
      setError(isAr ? 'الوصف مطلوب' : 'Description is required')
      return
    }

    setError('')
    setTemplateError('')
    setSubmitting(true)

    try {
      const { default: axiosInstance } = await import('@/libs/axios')
      const res = await axiosInstance.post(ENDPOINT_PATHS.evacuation.emergency, {
        templateId: selectedTemplate.id,
        emergencyType: selectedTemplate.emergencyType,
        location: location.trim(),
        description: description.trim()
      })

      const evacuationId: string = res.data?.evacuationId

      setOpen(false)

      if (evacuationId) {
        router.push(`/${lang}/operations-safety/evacuations/${evacuationId}`)
      } else {
        onSuccess?.()
        router.refresh()
      }
    } catch (err: any) {
      const msg =
        err?.response?.data?.message || err?.message || (isAr ? 'فشل في تشغيل الطوارئ' : 'Failed to trigger emergency')
      setError(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      {/* Trigger button — prominent red */}
      <Button
        variant='contained'
        color='error'
        size='small'
        startIcon={<i className='ri-alarm-warning-line' style={{ fontSize: 15 }} />}
        onClick={handleOpen}
        sx={{
          textTransform: 'none',
          fontWeight: 700,
          borderRadius: '10px',
          height: 38,
          px: 1.75,
          fontSize: '0.82rem',
          whiteSpace: 'nowrap',
          boxShadow: `0 2px 8px ${alpha(theme.palette.error.main, 0.35)}`,
          '&:hover': {
            boxShadow: `0 4px 14px ${alpha(theme.palette.error.main, 0.45)}`
          }
        }}
      >
        {isAr ? 'تشغيل الطوارئ' : 'Trigger Emergency'}
      </Button>

      {/* Emergency dialog */}
      <Dialog
        open={open}
        onClose={handleClose}
        fullWidth
        maxWidth='sm'
        PaperProps={{
          sx: {
            borderRadius: '16px',
            border: `2px solid ${alpha(theme.palette.error.main, 0.3)}`,
            overflow: 'hidden'
          }
        }}
      >
        {/* Red accent header */}
        <Box
          sx={{
            bgcolor: alpha(theme.palette.error.main, 0.08),
            borderBottom: `1px solid ${alpha(theme.palette.error.main, 0.2)}`,
            p: 3,
            display: 'flex',
            alignItems: 'center',
            gap: 2
          }}
        >
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: '12px',
              bgcolor: 'error.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              boxShadow: `0 4px 12px ${alpha(theme.palette.error.main, 0.4)}`
            }}
          >
            <i className='ri-alarm-warning-line' style={{ fontSize: 24, color: 'white' }} />
          </Box>
          <Box>
            <Typography variant='h6' fontWeight={800} color='error.dark'>
              {isAr ? 'تشغيل إخلاء طارئ' : 'Trigger Emergency Evacuation'}
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              {isAr
                ? 'سيتم إنشاء إخلاء طارئ فوري وتعيين الفريق تلقائياً'
                : 'An emergency evacuation will be created immediately with auto-assigned team'}
            </Typography>
          </Box>
        </Box>

        <DialogContent sx={{ pt: 3, pb: 1 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            {error && (
              <Alert severity='error' sx={{ borderRadius: '10px' }} onClose={() => setError('')}>
                {error}
              </Alert>
            )}

            {/* Template Selector */}
            <Autocomplete
              options={templates}
              loading={templatesLoading}
              getOptionLabel={opt => (isAr ? opt.nameAr || opt.name : opt.name)}
              isOptionEqualToValue={(o, v) => o.id === v.id}
              value={selectedTemplate}
              onChange={(_, v) => handleTemplateSelect(v)}
              renderOption={(props, opt) => (
                <li {...props} key={opt.id}>
                  <Box>
                    <Typography variant='body2' fontWeight={700}>
                      {isAr ? opt.nameAr || opt.name : opt.name}
                    </Typography>
                    <Typography variant='caption' color='text.secondary'>
                      {isAr ? opt.emergencyTypeAr || opt.emergencyType : opt.emergencyType}
                    </Typography>
                  </Box>
                </li>
              )}
              renderInput={params => (
                <TextField
                  {...params}
                  fullWidth
                  required
                  label={isAr ? 'قالب الطوارئ' : 'Emergency Template'}
                  placeholder={isAr ? 'اختر قالب الطوارئ...' : 'Select emergency template...'}
                  error={!!templateError}
                  helperText={templateError}
                  sx={fieldSx}
                  slotProps={{
                    input: {
                      ...params.InputProps,
                      startAdornment: (
                        <>
                          <i
                            className='ri-file-list-3-line'
                            style={{ fontSize: 15, opacity: 0.5, marginLeft: 8, marginRight: 4 }}
                          />
                          {params.InputProps.startAdornment}
                        </>
                      ),
                      endAdornment: (
                        <>
                          {templatesLoading ? <CircularProgress size={16} color='inherit' /> : null}
                          {params.InputProps.endAdornment}
                        </>
                      )
                    }
                  }}
                />
              )}
            />

            {/* Template preview chips */}
            {selectedTemplate && (
              <Paper
                elevation={0}
                sx={{
                  p: 1.5,
                  borderRadius: '10px',
                  border: `1px solid ${alpha(theme.palette.error.main, 0.25)}`,
                  bgcolor: alpha(theme.palette.error.main, 0.05),
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 0.75,
                  alignItems: 'center'
                }}
              >
                <Chip
                  size='small'
                  label={
                    isAr
                      ? selectedTemplate.emergencyTypeAr || selectedTemplate.emergencyType
                      : selectedTemplate.emergencyType
                  }
                  color='error'
                  variant='outlined'
                  sx={{ fontWeight: 700, fontSize: '0.72rem' }}
                />
                {selectedTemplate.generalProcedures?.length > 0 && (
                  <Chip
                    size='small'
                    label={`${selectedTemplate.generalProcedures.length} ${isAr ? 'إجراء' : 'procedures'}`}
                    sx={{ fontSize: '0.72rem' }}
                  />
                )}
                {selectedTemplate.assemblyPoints?.length > 0 && (
                  <Chip
                    size='small'
                    label={`${selectedTemplate.assemblyPoints.length} ${isAr ? 'نقطة تجمع' : 'assembly pts'}`}
                    sx={{ fontSize: '0.72rem' }}
                  />
                )}
                {selectedTemplate.roles?.length > 0 && (
                  <Chip
                    size='small'
                    label={`${selectedTemplate.roles.length} ${isAr ? 'دور' : 'roles'}`}
                    sx={{ fontSize: '0.72rem' }}
                  />
                )}
              </Paper>
            )}

            {/* Location */}
            <TextField
              fullWidth
              label={isAr ? 'الموقع' : 'Location'}
              placeholder={isAr ? 'أدخل موقع الطارئ' : 'Enter emergency location'}
              value={location}
              onChange={e => {
                setLocation(e.target.value)
                setError('')
              }}
              required
              sx={fieldSx}
            />

            {/* Description */}
            <TextField
              fullWidth
              multiline
              rows={3}
              label={isAr ? 'الوصف' : 'Description'}
              placeholder={isAr ? 'وصف موجز للحادثة...' : 'Brief description of the incident...'}
              value={description}
              onChange={e => {
                setDescription(e.target.value)
                setError('')
              }}
              required
              sx={fieldSx}
            />

            {/* Warning note */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 1.5,
                p: 2,
                borderRadius: '10px',
                bgcolor: alpha(theme.palette.warning.main, 0.08),
                border: `1px solid ${alpha(theme.palette.warning.main, 0.25)}`
              }}
            >
              <i
                className='ri-information-line'
                style={{ fontSize: 16, color: theme.palette.warning.dark, marginTop: 2, flexShrink: 0 }}
              />
              <Typography variant='caption' color='warning.dark' sx={{ lineHeight: 1.6 }}>
                {isAr
                  ? 'سيتم تعيين الفريق المدرب تلقائياً وإرسال الإجراءات ونقاط التجمع. لا يمكن التراجع عن هذا الإجراء.'
                  : 'The trained team will be auto-assigned with procedures and assembly points. This action cannot be undone.'}
              </Typography>
            </Box>
          </Box>
        </DialogContent>

        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button onClick={handleClose} disabled={submitting} color='inherit' sx={{ borderRadius: '10px' }}>
            {isAr ? 'إلغاء' : 'Cancel'}
          </Button>
          <Button
            onClick={handleTrigger}
            variant='contained'
            color='error'
            disabled={submitting}
            startIcon={
              submitting ? <CircularProgress size={16} color='inherit' /> : <i className='ri-alarm-warning-line' />
            }
            sx={{
              borderRadius: '10px',
              fontWeight: 700,
              px: 3,
              boxShadow: `0 4px 14px ${alpha(theme.palette.error.main, 0.4)}`
            }}
          >
            {submitting ? (isAr ? 'جاري التشغيل...' : 'Triggering...') : isAr ? 'تشغيل الطوارئ' : 'Trigger Emergency'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default TriggerEmergencyButton
