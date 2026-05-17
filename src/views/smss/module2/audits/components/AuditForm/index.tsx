'use client'

import { useEffect, useState } from 'react'

import { useParams } from 'next/navigation'

import {
  Dialog,
  DialogTitle,
  DialogContent,
  Button,
  Box,
  Divider,
  Typography,
  IconButton,
  alpha,
  useTheme,
  TextField
} from '@mui/material'
import { FormProvider, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import { ShieldCheck, X } from 'lucide-react'

import { useAuditTranslations } from '@/hooks/useAuditTranslations'
import { useDictionary } from '@/contexts/DictionaryContext'
import type {
  AuditDataType,
  AuditType
} from '@/services/operations-safety-services/audits/types'
import {
  getAuditTypes,

  // createAudit — POST /api/Audits unconfirmed. Use createAuditFromTemplate via CreateFromTemplateDialog instead.
  updateAudit,
  createAuditType,
  getAuditById
} from '@/services/operations-safety-services/audits'
import {
  getUsersCached,
  getDepartmentsCached
} from '@/services/sharedCacheUtils'
import type { User } from '@/services/usersService'
import type { Department } from '@/server/queries/lookupQueries'

import AuditFormFields from './AuditFormFields'
import { AuditTypeSchema, type AuditTypeSchemaType } from './AuditFormValidation'

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  mode?: 'add' | 'edit'
  auditId?: string | null
  onSuccess?: () => void
}

const AuditForm = ({ open, setOpen, mode = 'add', auditId, onSuccess }: Props) => {
  const isEdit = mode === 'edit' || !!auditId
  const t = useAuditTranslations()
  const dictionary = useDictionary()
  const shared = (dictionary['shared'] as any) || {}
  const { lang } = useParams()
  const isAr = lang === 'ar'
  const theme = useTheme()

  const [auditTypes, setAuditTypes] = useState<AuditType[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)

  const methods = useForm<AuditTypeSchemaType>({
    resolver: valibotResolver(AuditTypeSchema),
    defaultValues: {
      name: '',
      nameAr: '',
      description: '',
      descriptionAr: '',
      auditTypeId: 0,
      departmentId: '',
      auditorIds: [],
      externalAuditorIds: [],
      auditDate: new Date(),
      status: 'Draft'
    }
  })

  const { handleSubmit, reset, formState: { isSubmitting } } = methods

  useEffect(() => {
    if (open) {
      const fetchData = async () => {
        setLoading(true)

        try {
          const [types, deps, usr] = await Promise.all([
            getAuditTypes(),
            getDepartmentsCached(),
            getUsersCached()
          ])

          setAuditTypes(types)
          setDepartments(deps)
          setUsers(usr)

          if (auditId) {
            const fullData = await getAuditById(auditId)

            reset({
              id: fullData.id,
              name: fullData.name,
              nameAr: fullData.nameAr,
              description: fullData.description || '',
              descriptionAr: fullData.descriptionAr || '',
              auditTypeId: fullData.auditTypeId,
              departmentId: fullData.departmentId,
              auditorIds: fullData.auditors?.map(a => a.id) || [],
              externalAuditorIds: fullData.externalAuditors?.map(a => a.id) || [],
              auditDate: new Date(fullData.auditDate),
              status: String(fullData.status !== undefined && fullData.status !== null ? String(fullData.status) : undefined)
            })
          } else {
            reset({
              name: '',
              nameAr: '',
              description: '',
              descriptionAr: '',
              auditTypeId: 0,
              departmentId: '',
              auditorIds: [],
              externalAuditorIds: [],
              auditDate: new Date(),
              status: 'Draft'
            })
          }
        } catch (error) {
          console.error('Failed to fetch form data', error)
        } finally {
          setLoading(false)
        }
      }

      fetchData()
    }
  }, [open, auditId, reset])

  const handleClose = () => {
    setOpen(false)
  }

  const onSubmit = async (data: AuditTypeSchemaType) => {
    try {
      if (isEdit && auditId) {
        // Adapt to confirmed DTO for PUT
        const payload = {
          id: auditId,
          auditDate: data.auditDate.toISOString(),
          departmentId: data.departmentId,
          auditorIds: data.auditorIds,
          externalAuditorIds: data.externalAuditorIds,
          status: data.status
        }

        await updateAudit(auditId, payload as any)
      } else {
        // ⚠️ BLOCKED: POST /api/Audits is unconfirmed.
        // Audit creation must go through: POST /api/Audits/from-template/{templateId}
        // Use the "Create from Template" button on the Audits list instead.
        console.warn('[AuditForm] Direct create is disabled. Use CreateFromTemplateDialog.')
        throw new Error('Create audit is not available. Please use "Create from Template".')
      }

      onSuccess?.()
      handleClose()
    } catch (error) {
      console.error('Submission error:', error)
    }
  }

  const [openAuditTypeDialog, setOpenAuditTypeDialog] = useState(false)

  const [auditTypeFormData, setAuditTypeFormData] = useState({
    name: '',
    nameAr: '',
    description: '',
    descriptionAr: ''
  })

  const [auditTypeSaving, setAuditTypeSaving] = useState(false)

  const handleCreateAuditType = async () => {
    if (!auditTypeFormData.name.trim() || !auditTypeFormData.nameAr.trim()) return
    setAuditTypeSaving(true)

    try {
      await createAuditType({
        name: auditTypeFormData.name,
        nameAr: auditTypeFormData.nameAr,
        description: auditTypeFormData.description || undefined,
        descriptionAr: auditTypeFormData.descriptionAr || undefined,
        displayOrder: 0
      })
      setOpenAuditTypeDialog(false)
      setAuditTypeFormData({ name: '', nameAr: '', description: '', descriptionAr: '' })

      // Refresh types
      const types = await getAuditTypes()

      setAuditTypes(types)
    } catch (err) {
      console.error('Failed to create audit type', err)
    } finally {
      setAuditTypeSaving(false)
    }
  }

  return (
    <>
      <Dialog
        fullWidth
        open={open}
        onClose={handleClose}
        maxWidth='md'
        scroll='body'
        PaperProps={{
          sx: {
            borderRadius: '20px',
            overflow: 'hidden'
          }
        }}
      >
        <DialogTitle sx={{ p: 4, pb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: '14px',
                background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.3)}`
              }}
            >
              <ShieldCheck size={24} />
            </Box>
            <Box>
              <Typography variant='h5' fontWeight={800}>
                {isEdit ? (isAr ? 'تعديل المراجعة' : 'Edit Audit') : (isAr ? 'إضافة مراجعة جديدة' : 'Add New Audit')}
              </Typography>
              <Typography variant='body2' color='text.secondary'>
                {isEdit ? (isAr ? 'تحديث تفاصيل المراجعة الحالية' : 'Update existing audit details') : (isAr ? 'إنشاء سجل مراجعة جديد في النظام' : 'Create a new audit record in the system')}
              </Typography>
            </Box>
          </Box>
          <IconButton onClick={handleClose} disabled={isSubmitting}>
            <X size={20} />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ p: 4 }}>
          <FormProvider {...methods}>
            <form id='audit-form' onSubmit={handleSubmit(onSubmit)}>
              <AuditFormFields
                auditTypes={auditTypes}
                departments={departments}
                users={users}
                onAddType={() => setOpenAuditTypeDialog(true)}
              />
            </form>
          </FormProvider>
        </DialogContent>

        <Divider />
        <Box sx={{ p: 4, display: 'flex', justifyContent: 'flex-end', gap: 3 }}>
          <Button
            variant='outlined'
            color='secondary'
            onClick={handleClose}
            disabled={isSubmitting}
            sx={{ borderRadius: '10px', px: 4 }}
          >
            {shared.Cancel || 'Cancel'}
          </Button>
          <Button
            form='audit-form'
            type='submit'
            variant='contained'
            color='primary'
            disabled={isSubmitting}
            sx={{ borderRadius: '10px', px: 6, fontWeight: 700 }}
          >
            {isSubmitting ? (shared.Saving || 'Saving...') : (shared.Save || 'Save')}
          </Button>
        </Box>
      </Dialog>

      {/* Add Audit Type Dialog */}
      <Dialog
        open={openAuditTypeDialog}
        onClose={() => !auditTypeSaving && setOpenAuditTypeDialog(false)}
        maxWidth='sm'
        fullWidth
        PaperProps={{ sx: { borderRadius: '14px' } }}
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pb: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
          <Typography variant='h6' fontWeight={700}>
            {isAr ? 'إضافة نوع مراجعة' : 'Add Audit Type'}
          </Typography>
          <IconButton onClick={() => setOpenAuditTypeDialog(false)} size='small' disabled={auditTypeSaving}>
            <X size={20} />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 3, pt: 3 }}>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField
              fullWidth
              label={isAr ? 'الاسم (EN)' : 'Name (EN)'}
              value={auditTypeFormData.name}
              onChange={e => setAuditTypeFormData({ ...auditTypeFormData, name: e.target.value })}
              size='small'
            />
            <TextField
              fullWidth
              label={isAr ? 'الاسم (AR)' : 'Name (AR)'}
              value={auditTypeFormData.nameAr}
              onChange={e => setAuditTypeFormData({ ...auditTypeFormData, nameAr: e.target.value })}
              size='small'
              dir='rtl'
            />
          </Box>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField
              fullWidth
              label={isAr ? 'الوصف (EN)' : 'Description (EN)'}
              value={auditTypeFormData.description}
              onChange={e => setAuditTypeFormData({ ...auditTypeFormData, description: e.target.value })}
              multiline
              rows={2}
              size='small'
            />
            <TextField
              fullWidth
              label={isAr ? 'الوصف (AR)' : 'Description (AR)'}
              value={auditTypeFormData.descriptionAr}
              onChange={e => setAuditTypeFormData({ ...auditTypeFormData, descriptionAr: e.target.value })}
              multiline
              rows={2}
              size='small'
              dir='rtl'
            />
          </Box>
        </DialogContent>
        <Box sx={{ p: 3, pt: 2, display: 'flex', justifyContent: 'flex-end', gap: 2, borderTop: '1px solid', borderColor: 'divider' }}>
          <Button onClick={() => setOpenAuditTypeDialog(false)} disabled={auditTypeSaving} variant='outlined' color='secondary'>
            {shared.Cancel || 'Cancel'}
          </Button>
          <Button onClick={handleCreateAuditType} disabled={auditTypeSaving} variant='contained'>
            {auditTypeSaving ? (shared.Saving || 'Saving...') : (isAr ? 'إضافة' : 'Add')}
          </Button>
        </Box>
      </Dialog>
    </>
  )
}

export default AuditForm
