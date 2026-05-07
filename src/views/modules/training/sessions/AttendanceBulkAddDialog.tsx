'use client'

import { useEffect, useMemo, useState } from 'react'

import { useParams } from 'next/navigation'

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  Button,
  Autocomplete,
  TextField,
  CircularProgress,
  IconButton
} from '@mui/material'
import { toast } from 'react-hot-toast'

import { useDictionary } from '@/contexts/DictionaryContext'
import { bulkAddAttendancesToSession } from '@/services/training/attendance'

import type { AttendanceParticipantOption } from './AttendanceFormDialog'

interface AttendanceBulkAddDialogProps {
  open: boolean
  onClose: () => void
  onRefresh: () => void
  sessionId: string
  participants: AttendanceParticipantOption[]
  existingEmployeeIds: Set<string>
}

const AttendanceBulkAddDialog = ({
  open,
  onClose,
  onRefresh,
  sessionId,
  participants,
  existingEmployeeIds
}: AttendanceBulkAddDialogProps) => {
  const { lang: locale } = useParams()
  const dictionary = useDictionary()
  const tAtt = (dictionary as any)?.training?.attendance || {}
  const tSess = (dictionary as any)?.training?.sessions || {}
  const shared = (dictionary as any)?.shared || {}

  const [selected, setSelected] = useState<AttendanceParticipantOption[]>([])
  const [saving, setSaving] = useState(false)

  const available = useMemo(
    () => participants.filter(p => !existingEmployeeIds.has(p.employeeId)),
    [participants, existingEmployeeIds]
  )

  useEffect(() => {
    if (open) {
      setSelected([])
    }
  }, [open])

  const handleClose = () => {
    if (!saving) {
      setSelected([])
      onClose()
    }
  }

  const onSubmit = async () => {
    if (selected.length === 0) {
      toast.error(
        tSess.bulkAddSelectAtLeastOne ||
          (locale === 'ar' ? 'اختر متدرباً واحداً على الأقل' : 'Select at least one trainee')
      )

      return
    }

    const ids = [...new Set(selected.map(p => p.employeeId).filter(Boolean))]

    try {
      setSaving(true)
      await bulkAddAttendancesToSession(sessionId, ids)
      toast.success(shared.messages?.success || 'Added successfully')
      setSelected([])
      onClose()
      onRefresh()
    } catch (error: any) {
      console.error(error)
      const errMsgs = error.response?.data?.errors
        ? Object.values(error.response.data.errors).flat().join(' | ')
        : error.response?.data?.message || error.response?.data?.title || error.message

      toast.error(errMsgs || shared.messages?.error || 'Bulk add failed')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth='sm' fullWidth PaperProps={{ sx: { borderRadius: 0 } }}>
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: 2,
          borderBottom: '1px solid',
          borderColor: 'divider'
        }}
      >
        <Typography variant='h6' component='span' fontWeight={700}>
          {tSess.bulkAddAttendance || (locale === 'ar' ? 'إضافة حضور (مجموعة)' : 'Bulk add attendance')}
        </Typography>
        <IconButton onClick={handleClose} size='small' disabled={saving}>
          <i className='ri-close-line' />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 3 }}>
        <Typography variant='body2' color='text.secondary' sx={{ mb: 2, lineHeight: 1.6 }}>
          {tSess.bulkAddAttendanceHint ||
            (locale === 'ar'
              ? 'يُنشئ سجلات حضور للمتدربين المحددين دفعة واحدة (بدون توقيع أو تفاصيل فردية). لإكمال التفاصيل استخدم «إضافة حضور» أو «تقييم» لاحقاً.'
              : 'Creates attendance rows for all selected trainees at once (no per-person signature). Use single «Add attendance» or «Evaluate» to complete details later.')}
        </Typography>

        <Autocomplete
          multiple
          options={available}
          value={selected}
          onChange={(_, v) => setSelected(v)}
          getOptionLabel={o => o.label}
          isOptionEqualToValue={(a, b) => a.employeeId === b.employeeId}
          disabled={saving || available.length === 0}
          renderInput={params => (
            <TextField
              {...params}
              label={tAtt.selectUser || (locale === 'ar' ? 'المتدربون' : 'Trainees')}
              placeholder={
                tSess.bulkAddSelectPlaceholder || (locale === 'ar' ? 'اختر واحداً أو أكثر…' : 'Select one or more…')
              }
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}
            />
          )}
        />

        {available.length === 0 ? (
          <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mt: 1.5 }}>
            {tSess.bulkAddNoAvailable ||
              (locale === 'ar'
                ? 'لا يوجد متدربون جدد لإضافتهم (الجميع مسجّلون بالفعل أو لا توجد مستخدمين نشطون).'
                : 'No trainees left to add (all already on the list, or no active users).')}
          </Typography>
        ) : null}
      </DialogContent>

      <DialogActions sx={{ p: 3, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
        <Button
          onClick={handleClose}
          disabled={saving}
          variant='outlined'
          color='secondary'
          sx={{ borderRadius: '8px', px: 3 }}
        >
          {shared.cancel || 'Cancel'}
        </Button>
        <Button
          onClick={onSubmit}
          disabled={saving || selected.length === 0}
          variant='contained'
          sx={{ borderRadius: '8px', px: 3 }}
          startIcon={saving ? <CircularProgress size={18} color='inherit' /> : <i className='ri-group-line' />}
        >
          {saving
            ? shared.saving || (locale === 'ar' ? 'جاري الإضافة…' : 'Adding…')
            : tSess.bulkAddSubmit || (locale === 'ar' ? 'إضافة المحددين' : 'Add selected')}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default AttendanceBulkAddDialog
