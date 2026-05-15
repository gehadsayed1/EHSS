'use client'

import { useState } from 'react'

import { useParams, useRouter } from 'next/navigation'

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  IconButton,
  CircularProgress,
  List,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  Chip,
  alpha,
  useTheme
} from '@mui/material'
import { ClipboardList, X, ChevronRight } from 'lucide-react'
import { toast } from 'react-hot-toast'

import { createAuditFromTemplate } from '@/services/operations-safety-services/audits'
import { useDictionary } from '@/contexts/DictionaryContext'
import type { AuditTemplateListItemDTO } from '@/services/operations-safety-services/audits/types'

interface CreateFromTemplateDialogProps {
  open: boolean
  setOpen: (open: boolean) => void
  templates: AuditTemplateListItemDTO[]
  onSuccess?: () => void
}

const CreateFromTemplateDialog = ({ open, setOpen, templates, onSuccess }: CreateFromTemplateDialogProps) => {
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null)
  const [creating, setCreating] = useState(false)
  const { lang } = useParams()
  const isAr = lang === 'ar'
  const theme = useTheme()
  const dictionary = useDictionary()
  const router = useRouter()

  const handleClose = () => {
    if (creating) return
    setSelectedTemplateId(null)
    setOpen(false)
  }

  const handleCreate = async () => {
    if (!selectedTemplateId) return
    setCreating(true)

    try {
      const newAudit = await createAuditFromTemplate(selectedTemplateId)

      toast.success(isAr ? 'تم إنشاء المراجعة بنجاح' : 'Audit created successfully')
      handleClose()
      onSuccess?.()

      // Navigate to the new audit details
      if (newAudit?.id) {
        router.push(`/${lang}/operations-safety/audits/${newAudit.id}`)
      }
    } catch (err) {
      console.error(err)
      toast.error(isAr ? 'فشل إنشاء المراجعة' : 'Failed to create audit')
    } finally {
      setCreating(false)
    }
  }

  const activeTemplates = templates.filter(t => t.isActive)

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth='sm'
      sx={{ '& .MuiDialog-paper': { borderRadius: '16px' } }}
    >
      <DialogTitle sx={{ p: 3, pb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 36, height: 36, borderRadius: '10px',
              bgcolor: alpha(theme.palette.primary.main, 0.1),
              display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'primary.main'
            }}
          >
            <ClipboardList size={18} />
          </Box>
          <Typography variant='h6' fontWeight={700}>
            {isAr ? 'إنشاء مراجعة من قالب' : 'Create Audit from Template'}
          </Typography>
        </Box>
        <IconButton onClick={handleClose} disabled={creating} size='small'>
          <X size={20} />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ px: 3, pb: 1 }}>
        <Typography variant='body2' color='text.secondary' sx={{ mb: 2 }}>
          {isAr
            ? 'اختر قالبًا لإنشاء مراجعة جديدة. سيتم نسخ بنود القالب إلى المراجعة الجديدة.'
            : 'Select a template to generate a new audit. All findings from the template will be copied.'}
        </Typography>

        {activeTemplates.length === 0 ? (
          <Box sx={{ py: 6, textAlign: 'center' }}>
            <Typography color='text.secondary'>
              {isAr ? 'لا توجد قوالب نشطة. أنشئ قالبًا أولاً.' : 'No active templates. Please create a template first.'}
            </Typography>
            <Button
              variant='outlined'
              size='small'
              sx={{ mt: 2 }}
              onClick={() => {
                handleClose()
                router.push(`/${lang}/operations-safety/audits/templates`)
              }}
            >
              {isAr ? 'إدارة القوالب' : 'Manage Templates'}
            </Button>
          </Box>
        ) : (
          <List disablePadding sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '12px', overflow: 'hidden' }}>
            {activeTemplates.map((template, index) => (
              <ListItemButton
                key={template.id}
                selected={selectedTemplateId === template.id}
                onClick={() => setSelectedTemplateId(template.id)}
                sx={{
                  borderBottom: index < activeTemplates.length - 1 ? '1px solid' : 'none',
                  borderColor: 'divider',
                  '&.Mui-selected': {
                    bgcolor: alpha(theme.palette.primary.main, 0.08),
                    '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.12) }
                  }
                }}
              >
                <ListItemIcon sx={{ minWidth: 36 }}>
                  <ClipboardList size={16} color={selectedTemplateId === template.id ? theme.palette.primary.main : theme.palette.text.secondary} />
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Typography variant='body2' fontWeight={600}>
                      {isAr ? template.nameAr || template.name : template.name}
                    </Typography>
                  }
                  secondary={
                    <Typography variant='caption' color='text.secondary'>
                      {isAr ? template.auditTypeNameAr || template.auditTypeName : template.auditTypeName}
                    </Typography>
                  }
                />
                <Chip
                  label={isAr ? 'نشط' : 'Active'}
                  size='small'
                  color='success'
                  variant='outlined'
                  sx={{ mr: 1, fontSize: '0.7rem' }}
                />
                {selectedTemplateId === template.id && (
                  <ChevronRight size={16} color={theme.palette.primary.main} />
                )}
              </ListItemButton>
            ))}
          </List>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 3, pt: 2 }}>
        <Button onClick={handleClose} disabled={creating}>
          {(dictionary['shared'] as any)?.Cancel || 'Cancel'}
        </Button>
        <Button
          variant='contained'
          onClick={handleCreate}
          disabled={!selectedTemplateId || creating || activeTemplates.length === 0}
          startIcon={creating ? <CircularProgress size={16} color='inherit' /> : null}
          sx={{ px: 3 }}
        >
          {isAr ? 'إنشاء مراجعة' : 'Create Audit'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default CreateFromTemplateDialog
