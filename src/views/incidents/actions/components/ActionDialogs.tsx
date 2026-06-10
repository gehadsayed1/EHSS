'use client'

import {
  Box,
  Typography,
  TextField,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  InputAdornment
} from '@mui/material'

import { Controller } from 'react-hook-form'

import type { CorrectiveAction } from '@/types/incidents'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import UserPicker from '@/components/ssmsComponents/UserPicker'
import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'
import ActionAttachmentsModal from '../../details/components/ActionAttachmentsModal'
import DepartmentPicker from './DepartmentPicker'
import { PRIORITIES, ACTION_TYPES } from './constants'

interface ActionDialogsProps {
  openDialog: boolean
  handleClose: () => void
  submitting: boolean
  selectedAction: CorrectiveAction | null
  actionMenuAction: CorrectiveAction | null
  openDeleteModal: boolean
  setOpenDeleteModal: (v: boolean) => void
  openCompleteModal: boolean
  setOpenCompleteModal: (v: boolean) => void
  openApproveModal: boolean
  setOpenApproveModal: (v: boolean) => void
  openRejectModal: boolean
  setOpenRejectModal: (v: boolean) => void
  openAttachmentsModal: boolean
  setOpenAttachmentsModal: (v: boolean) => void
  handleDelete: () => void
  handleComplete: () => void
  handleApprove: () => void
  handleReject: () => void
  signature: string
  setSignature: (v: string) => void
  approveSignature: string
  setApproveSignature: (v: string) => void
  rejectReason: string
  setRejectReason: (v: string) => void
  locale: string
  shared: any
  control: any
  errors: any
  assignmentType: string
  watch: any
  setValue: any
  handleSubmit: any
  onSubmit: any
  fetchActions: () => void
}

export default function ActionDialogs({
  openDialog,
  handleClose,
  submitting,
  selectedAction,
  actionMenuAction,
  openDeleteModal,
  setOpenDeleteModal,
  openCompleteModal,
  setOpenCompleteModal,
  openApproveModal,
  setOpenApproveModal,
  openRejectModal,
  setOpenRejectModal,
  openAttachmentsModal,
  setOpenAttachmentsModal,
  handleDelete,
  handleComplete,
  handleApprove,
  handleReject,
  signature,
  setSignature,
  approveSignature,
  setApproveSignature,
  rejectReason,
  setRejectReason,
  locale,
  shared,
  control,
  errors,
  assignmentType,
  watch,
  setValue,
  handleSubmit,
  onSubmit,
  fetchActions
}: ActionDialogsProps) {
  return (
    <>
      {/* Edit / Create Dialog */}
      <Dialog open={openDialog} onClose={handleClose} fullWidth maxWidth='md' scroll='paper'>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 2, pb: 2 }}>
          <Box sx={{ width: 36, height: 36, borderRadius: '8px', bgcolor: 'primary.lighter', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'primary.main' }}>
            <i className='ri-pencil-line' style={{ fontSize: 20 }} />
          </Box>
          <Box>
            <Typography variant='h6' fontWeight={700}>
              {selectedAction
                ? `${shared.EditAction || 'Edit Action'}: ${selectedAction.actionNumber}`
                : shared.AddAction || 'Add New Action'}
            </Typography>
            <Typography variant='caption' color='text.disabled'>
              {(shared.FillActionDetails || 'Fill in the details of the required action')}
            </Typography>
          </Box>
        </DialogTitle>

        <DialogContent dividers sx={{ pt: 4 }}>
          <form id='capa-form' onSubmit={handleSubmit(onSubmit)} noValidate>
            <Grid container spacing={5}>
              {selectedAction && (
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    variant='filled'
                    label={shared.ActionNumber || 'Action Number'}
                    value={selectedAction?.actionNumber || ''}
                    disabled
                  />
                </Grid>
              )}

              <Grid size={{ xs: 12, md: 6 }}>
                <Controller
                  name='description'
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      required
                      multiline
                      rows={3}
                      variant='filled'
                      label={shared.ActionDescriptionEn || 'Action Description (EN)'}
                      error={!!errors.description}
                      helperText={errors.description?.message as any}
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <Controller
                  name='descriptionAr'
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      multiline
                      rows={3}
                      variant='filled'
                      label={shared.ActionDescriptionAr || 'Action Description (AR)'}
                      inputProps={{ dir: 'rtl' }}
                      error={!!errors.descriptionAr}
                      helperText={errors.descriptionAr?.message as any}
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <Controller
                  name='actionType'
                  control={control}
                  render={({ field }) => (
                    <FormControl fullWidth variant='filled' required error={!!errors.actionType}>
                      <InputLabel>{shared.ActionType || 'Action Type'}</InputLabel>
                      <Select {...field} value={field.value ?? ''}>
                        {ACTION_TYPES.map(t => (
                          <MenuItem key={t.id} value={t.id}>
                            {locale === 'ar' ? t.nameAr : t.nameEn}
                          </MenuItem>
                        ))}
                      </Select>
                      {errors.actionType && (
                        <Typography variant='caption' color='error' sx={{ mx: 4, mt: 1 }}>
                          {errors.actionType.message as any}
                        </Typography>
                      )}
                    </FormControl>
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <Controller
                  name='priority'
                  control={control}
                  render={({ field }) => (
                    <FormControl fullWidth variant='filled' required error={!!errors.priority}>
                      <InputLabel>{shared.Priority || 'Priority'}</InputLabel>
                      <Select {...field} value={field.value ?? ''}>
                        {PRIORITIES.map(p => (
                          <MenuItem key={p.id} value={p.id}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                              <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: p.color }} />
                              {locale === 'ar' ? p.nameAr : p.nameEn}
                            </Box>
                          </MenuItem>
                        ))}
                      </Select>
                      {errors.priority && (
                        <Typography variant='caption' color='error' sx={{ mx: 4, mt: 1 }}>
                          {errors.priority.message as any}
                        </Typography>
                      )}
                    </FormControl>
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <Controller
                  name='dueDate'
                  control={control}
                  render={({ field }) => (
                    <AppReactDatepicker
                      selected={field.value}
                      onChange={date => field.onChange(date)}
                      placeholderText={shared.PickDate || 'Pick a date'}
                      customInput={
                        <TextField
                          fullWidth
                          variant='filled'
                          label={shared.DueDate || 'Due Date'}
                          required
                          error={!!errors.dueDate}
                          helperText={errors.dueDate?.message as any}
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position='start'>
                                <i className='ri-calendar-line' />
                              </InputAdornment>
                            )
                          }}
                        />
                      }
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <Box sx={{ p: 4, bgcolor: 'action.hover', borderRadius: '8px' }}>
                  <Typography variant='subtitle2' fontWeight={700} sx={{ mb: 3 }}>
                    {shared.AssignTo || 'Assign To'}
                  </Typography>

                  <Grid container spacing={4}>
                    <Grid size={{ xs: 12, md: 4 }}>
                      <Controller
                        name='assignmentType'
                        control={control}
                        render={({ field }) => (
                          <FormControl fullWidth variant='filled'>
                            <InputLabel>{shared.AssignmentType || 'Assignment Type'}</InputLabel>
                            <Select {...field}>
                              <MenuItem value='User'>{shared.SpecificUser || 'Specific User'}</MenuItem>
                              <MenuItem value='Department'>{shared.Department || 'Department'}</MenuItem>
                            </Select>
                          </FormControl>
                        )}
                      />
                    </Grid>

                    <Grid size={{ xs: 12, md: 8 }}>
                      {assignmentType === 'User' ? (
                        <UserPicker
                          label={shared.AssignedTo || 'Assigned To'}
                          value={watch('assignedToUserName') || ''}
                          onChange={(name, _, id) => {
                            setValue('assignedToUserId', id || '')
                            setValue('assignedToUserName', name || '')
                          }}
                          locale={locale}
                        />
                      ) : (
                        <DepartmentPicker
                          label={shared.Department || 'Department'}
                          value={watch('assignedToDepartmentId') || ''}
                          onChange={id => setValue('assignedToDepartmentId', id)}
                          locale={locale}
                        />
                      )}
                    </Grid>
                  </Grid>
                </Box>
              </Grid>
            </Grid>
          </form>
        </DialogContent>

        <DialogActions sx={{ p: 4 }}>
          <Button onClick={handleClose} color='secondary' disabled={submitting}>
            {shared.Cancel || 'Cancel'}
          </Button>
          <Button
            variant='contained'
            onClick={handleSubmit(onSubmit)}
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={20} color='inherit' /> : <i className='ri-save-3-line' />}
          >
            {shared.Save || 'Save Action'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={openDeleteModal} onClose={() => !submitting && setOpenDeleteModal(false)}>
        <DialogTitle>{shared.ConfirmDelete || 'Confirm Delete'}</DialogTitle>
        <DialogContent>
          <Typography>
            {locale === 'ar'
              ? `هل أنت متأكد من حذف الإجراء رقم ${actionMenuAction?.actionNumber}؟`
              : `Are you sure you want to delete action ${actionMenuAction?.actionNumber}?`}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteModal(false)} disabled={submitting}>
            {shared.Cancel || 'Cancel'}
          </Button>
          <Button onClick={handleDelete} color='error' variant='contained' disabled={submitting}>
            {submitting ? <CircularProgress size={20} color='inherit' /> : shared.Delete || 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Complete Modal */}
      <Dialog open={openCompleteModal} onClose={() => !submitting && setOpenCompleteModal(false)} maxWidth='sm' fullWidth>
        <DialogTitle>{shared.CompleteActionEvidence || 'Complete Action & Upload Evidence'}</DialogTitle>
        <DialogContent>
          <Box sx={{ mb: 4, p: 3, bgcolor: 'info.lighter', borderRadius: '8px', border: '1px dashed', borderColor: 'info.main' }}>
            <Typography variant='body2' color='info.main' fontWeight={600}>
              {locale === 'ar'
                ? 'تنبيه: يرجى التأكد من رفع كافة الأدلة (صور، مستندات) قبل التوقيع.'
                : 'Note: Please ensure all evidence (photos, documents) are uploaded before signing.'}
            </Typography>
            <Button
              size='small'
              startIcon={<i className='ri-attachment-line' />}
              onClick={() => setOpenAttachmentsModal(true)}
              sx={{ mt: 2 }}
            >
              {shared.UploadAttachmentsNow || 'Upload Attachments Now'}
            </Button>
          </Box>
          <Typography sx={{ mb: 4 }}>
            {locale === 'ar'
              ? 'يرجى التوقيع أدناه لإرسال الإجراء للمراجعة'
              : 'Please sign below to submit the action for review'}
          </Typography>
          <SignaturePadField value={signature} onChange={setSignature} label={shared.Signature || 'Signature'} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenCompleteModal(false)} disabled={submitting}>
            {shared.Cancel || 'Cancel'}
          </Button>
          <Button onClick={handleComplete} color='success' variant='contained' disabled={submitting || !signature}>
            {submitting ? <CircularProgress size={20} color='inherit' /> : shared.Complete || 'Complete'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Approve Modal */}
      <Dialog open={openApproveModal} onClose={() => !submitting && setOpenApproveModal(false)} maxWidth='sm' fullWidth>
        <DialogTitle>{shared.Approve || 'Approve Action'}</DialogTitle>
        <DialogContent dividers>
          <Typography sx={{ mb: 4 }}>
            {locale === 'ar'
              ? 'يرجى التوقيع أدناه للموافقة النهائية على تنفيذ هذا الإجراء.'
              : 'Please sign below for final approval of this action execution.'}
          </Typography>
          <SignaturePadField
            value={approveSignature}
            onChange={setApproveSignature}
            label={shared.ManagerSignature || 'Manager Signature'}
          />
        </DialogContent>
        <DialogActions sx={{ px: 6, pb: 6 }}>
          <Button variant='outlined' color='secondary' onClick={() => setOpenApproveModal(false)}>
            {shared.Cancel || 'Cancel'}
          </Button>
          <Button variant='contained' onClick={handleApprove} disabled={submitting || !approveSignature}>
            {shared.Approve || 'Approve'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Reject Modal */}
      <Dialog open={openRejectModal} onClose={() => !submitting && setOpenRejectModal(false)} maxWidth='sm' fullWidth>
        <DialogTitle>{shared.RejectAction || 'Reject Action'}</DialogTitle>
        <DialogContent dividers>
          <Typography sx={{ mb: 4 }}>
            {locale === 'ar'
              ? 'يرجى ذكر سبب الرفض لإعادة الإجراء للمنفذ لتصحيحه.'
              : 'Please state the reason for rejection to return the action to the assignee for correction.'}
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={3}
            variant='filled'
            label={shared.RejectionReason || 'Rejection Reason'}
            value={rejectReason}
            onChange={e => setRejectReason(e.target.value)}
          />
        </DialogContent>
        <DialogActions sx={{ px: 6, pb: 6 }}>
          <Button variant='outlined' color='secondary' onClick={() => setOpenRejectModal(false)}>
            {shared.Cancel || 'Cancel'}
          </Button>
          <Button
            variant='contained'
            color='error'
            disabled={submitting || !rejectReason}
            onClick={handleReject}
          >
            {shared.ConfirmReject || 'Confirm Reject'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Attachments Modal */}
      {actionMenuAction && (
        <ActionAttachmentsModal
          open={openAttachmentsModal}
          onClose={() => setOpenAttachmentsModal(false)}
          actionId={actionMenuAction.id}
          actionNumber={actionMenuAction.actionNumber}
          locale={locale}
        />
      )}
    </>
  )
}
