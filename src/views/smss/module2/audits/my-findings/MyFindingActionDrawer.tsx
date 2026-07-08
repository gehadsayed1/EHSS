'use client'

import { useState, useEffect } from 'react'

import {
  Drawer,
  Box,
  Typography,
  IconButton,
  Button,
  TextField,
  Divider,
  alpha,
  useTheme,
  CircularProgress,
  FormHelperText,
  Grid
} from '@mui/material'

import { useAuditTranslations } from '@/hooks/useAuditTranslations'
import { useLocale } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import type { AuditFinding, CompleteAuditFindingModel } from '@/services/operations-safety-services/audits/types'
import { completeAuditFinding, uploadAuditFile } from '@/services/operations-safety-services/audits'
import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'
import FileUploader from '@/components/ssmsComponents/FileUploader'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

interface MyFindingActionDrawerProps {
  open: boolean
  onClose: () => void
  finding: AuditFinding | null
  onSuccess: () => void
}

const MyFindingActionDrawer = ({
  open,
  onClose,
  finding,
  onSuccess
}: MyFindingActionDrawerProps) => {
  const theme = useTheme()
  const t = useAuditTranslations()
  const locale = useLocale()
  const isAr = locale === 'ar'

  const [loading, setLoading] = useState(false)
  const [signature, setSignature] = useState<string | null>(null)
  const [notes, setNotes] = useState('')
  const [notesAr, setNotesAr] = useState('')
  const [files, setFiles] = useState<File[] | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setSignature(null)
      setNotes('')
      setNotesAr('')
      setFiles(null)
      setError('')
    }
  }, [open])

  const handleSubmit = async () => {
    if (!finding) return

    if (!signature) {
      setError(t?.validation?.signatureRequired || 'Signature is required')

      return
    }

    setLoading(true)
    setError('')

    try {
      const uploadedAttachmentNames: string[] = []

      if (files && files.length > 0) {
        for (const file of files) {
          const uploadRes = await uploadAuditFile(file)

          if (uploadRes?.fileName) {
            uploadedAttachmentNames.push(uploadRes.fileName)
          }
        }
      }

      const payload: CompleteAuditFindingModel = {
        findingId: finding.id,
        signature: signature,
        notes: notes,
        notesAr: notesAr,
        attachments: uploadedAttachmentNames
      }

      await completeAuditFinding(finding.id, payload)
      onSuccess()
      onClose()
    } catch (err) {
      console.error('Error completing finding:', err)
      setError(t?.messages?.error || 'An error occurred while saving.')
    } finally {
      setLoading(false)
    }
  }

  if (!finding) return null

  return (
    <Drawer
      anchor='right'
      open={open}
      onClose={loading ? undefined : onClose}
      PaperProps={{
        sx: { width: { xs: '100%', sm: 500 }, borderRadius: isAr ? '20px 0 0 20px' : '0 20px 20px 0' }
      }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        {/* Header */}
        <Box sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 5,
          py: 4,
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: alpha(theme.palette.primary.main, 0.02)
        }}>
          <Box>
            <Typography variant='h6' fontWeight={700} color='primary.main'>
              {t?.corrector?.dialogTitle || 'Complete Finding'}
            </Typography>
            <Typography variant='caption' color='text.secondary'>
              {finding.id.substring(0, 8).toUpperCase()}
            </Typography>
          </Box>
          <IconButton onClick={onClose} disabled={loading}>
            <i className='ri-close-line' />
          </IconButton>
        </Box>

        <Box sx={{ flex: 1, overflowY: 'auto', p: 5 }}>
          {/* Finding Details (Read-only) */}
          <Box sx={{ mb: 6, p: 4, bgcolor: 'action.hover', borderRadius: '12px' }}>
            <Typography variant='subtitle2' fontWeight={700} gutterBottom>
              {t?.findings?.title || 'Finding'}
            </Typography>
            <Typography variant='body2' sx={{ mb: 3 }}>
              {isAr ? finding.findingAr || finding.finding : finding.finding}
            </Typography>

            <Typography variant='subtitle2' fontWeight={700} gutterBottom>
              {t?.corrector?.correctiveAction || 'Recommendation / Action'}
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              {isAr ? finding.recommendationAr || finding.recommendation : finding.recommendation}
            </Typography>
          </Box>

          <Divider sx={{ mb: 6 }} />

          {/* Action Form */}
          <Grid container spacing={4}>
            <Grid size={{ xs: 12 }}>
              <Typography variant='subtitle2' fontWeight={700} sx={{ mb: 1.5 }}>
                {t?.corrector?.notes || 'Completion Notes (English)'}
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={3}
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder={t?.corrector?.notesPlaceholder || 'Enter notes in English...'}
                sx={{ '& .MuiInputBase-root': { borderRadius: '10px' } }}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Typography variant='subtitle2' fontWeight={700} sx={{ mb: 1.5 }}>
                {t?.corrector?.notesAr || 'Completion Notes (Arabic)'}
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={3}
                value={notesAr}
                onChange={e => setNotesAr(e.target.value)}
                placeholder={t?.corrector?.notesArPlaceholder || 'أدخل الملاحظات بالعربية...'}
                sx={{ '& .MuiInputBase-root': { borderRadius: '10px' } }}
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Typography variant='subtitle2' fontWeight={700} sx={{ mb: 1.5 }}>
                {t?.shared?.Attachments || 'Attachments'}
              </Typography>
              <FileUploader
                label={t?.shared?.clickToUpload || 'Upload Evidence'}
                value={files}
                onChange={(newFiles) => setFiles(newFiles)}
                multiple
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Box sx={{ mt: 2, textAlign: 'center' }}>
                <Typography variant='subtitle2' fontWeight={700} sx={{ mb: 1.5 }}>
                  {t?.corrector?.signatureRequired || 'Digital Signature'}
                </Typography>
                <SignaturePadField
                  value={signature || undefined}
                  onChange={val => {
                    setSignature(val || null)
                    setError('')
                  }}
                />
                {error && <FormHelperText error sx={{ textAlign: 'center', mt: 1 }}>{error}</FormHelperText>}
              </Box>
            </Grid>
          </Grid>
        </Box>

        {/* Footer */}
        <Box sx={{ p: 4, borderTop: '1px solid', borderColor: 'divider', display: 'flex', gap: 2 }}>
          <Button
            fullWidth
            variant='outlined'
            color='secondary'
            onClick={onClose}
            disabled={loading}
            sx={{ borderRadius: '10px' }}
          >
            {t?.common?.cancel || 'Cancel'}
          </Button>
          <PermissionGate permission={PERMISSIONS.AUDITS.EDIT}>
            <Button
              fullWidth
              variant='contained'
              color='success'
              onClick={handleSubmit}
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} color='inherit' /> : <i className='ri-check-line' />}
              sx={{ borderRadius: '10px' }}
            >
              {t?.corrector?.confirmCompletion || 'Submit'}
            </Button>
          </PermissionGate>
        </Box>
      </Box>
    </Drawer>
  )
}

export default MyFindingActionDrawer
