'use client'

import { useState } from 'react'
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Box,
  Typography,
  Alert,
  CircularProgress,
  Autocomplete
} from '@mui/material'
import { useTheme, alpha } from '@mui/material/styles'
import { useParams, useRouter } from 'next/navigation'
import { useEvacuationTranslations } from '@/hooks/useEvacuationTranslations'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'

// ─── Emergency cause options (from docs) ─────────────────────────────────────

const EMERGENCY_CAUSES_EN = [
  'Fire',
  'Earthquake',
  'Gas Leak',
  'Hazard Spill',
  'Explosion',
  'Building Collapse',
  'Natural Disaster',
  'Major Accident',
  'Security Threat'
]

const EMERGENCY_CAUSES_AR = [
  'حريق',
  'زلزال',
  'تسرب غاز',
  'انسكاب مواد خطرة',
  'انفجار',
  'انهيار مبنى',
  'كارثة طبيعية',
  'حادث كبير',
  'تهديد أمني'
]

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
  const [emergencyType, setEmergencyType] = useState('')
  const [location, setLocation] = useState('')
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const causes = isAr ? EMERGENCY_CAUSES_AR : EMERGENCY_CAUSES_EN

  const handleOpen = () => {
    setEmergencyType('')
    setLocation('')
    setDescription('')
    setError('')
    setOpen(true)
  }

  const handleClose = () => {
    if (!submitting) setOpen(false)
  }

  const handleTrigger = async () => {
    if (!emergencyType.trim()) {
      setError(isAr ? 'نوع الطارئ مطلوب' : 'Emergency type is required')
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
    setSubmitting(true)

    try {
      const { default: axiosInstance } = await import('@/libs/axios')
      const res = await axiosInstance.post(ENDPOINT_PATHS.evacuation.emergency, {
        emergencyType: emergencyType.trim(),
        location: location.trim(),
        description: description.trim()
      })

      const evacuationId: string = res.data?.evacuationId

      setOpen(false)

      if (evacuationId) {
        // Navigate directly to the new emergency evacuation detail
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

            {/* Emergency Type */}
            <Autocomplete
              freeSolo
              options={causes}
              value={emergencyType}
              onInputChange={(_, val) => {
                setEmergencyType(val)
                setError('')
              }}
              renderOption={(props, opt) => (
                <li {...props} key={opt}>
                  {opt}
                </li>
              )}
              renderInput={params => (
                <TextField
                  {...params}
                  fullWidth
                  label={isAr ? 'نوع الطارئ' : 'Emergency Type'}
                  placeholder={isAr ? 'مثال: حريق، تسرب غاز...' : 'e.g. Fire, Gas Leak...'}
                  required
                  sx={fieldSx}
                />
              )}
            />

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
