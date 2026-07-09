'use client'

import { useState, useEffect, useCallback } from 'react'

import { Typography, Box, CircularProgress, Card, CardContent, IconButton, Tooltip } from '@mui/material'

import { useSession } from 'next-auth/react'
import { toast } from 'react-hot-toast'
import { useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'

import { useDictionary } from '@/contexts/DictionaryContext'
import {
  getCorrectiveActions,
  updateCorrectiveAction,
  deleteCorrectiveAction,
  completeCorrectiveAction,
  approveCorrectiveAction,
  createCorrectiveAction
} from '@/services/incident/correctiveActions'
import type { CorrectiveAction } from '@/types/incidents'
import { useAppPermission } from '@/hooks/usePermissions'
import { ARABIC_REGEX, ENGLISH_REGEX } from '@/utils/validation'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import ExportButton from '@/components/shared/ExportButton'
import type { ListExportColumn } from '@/utils/listExcelColumns'

import CorrectiveActionsFilterBar from './components/CorrectiveActionsFilterBar'
import CorrectiveActionsTable from './components/CorrectiveActionsTable'
import ActionDialogs from './components/ActionDialogs'

const correctiveActionExportColumns: ListExportColumn<any>[] = [
  { key: 'description', label: 'Description', width: 30 },
  { key: 'descriptionAr', label: 'Description (AR)', width: 30 },
  { key: 'type', label: 'Type', width: 15 },
  { key: 'priority', label: 'Priority', width: 12 },
  { key: 'status', label: 'Status', width: 15 },
  { key: 'assignedToName', label: 'Assigned To', width: 20 },
  { key: 'dueDate', label: 'Due Date', width: 15, format: 'date' as const }
]

const CorrectiveActionsListView = ({ locale }: { locale: string }) => {
  const dictionary = useDictionary()
  const shared = (dictionary['shared'] as any) || {}
  const { data: session } = useSession()
  const { hasPermission } = useAppPermission()

  const [items, setItems] = useState<CorrectiveAction[]>([])
  const [totalCount, setTotalCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [searchTerm, setSearchTerm] = useState('')
  const [searchValue, setSearchValue] = useState('')
  const [statusFilter, setStatusFilter] = useState<number | 'all'>('all')

  const [openDialog, setOpenDialog] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [actionMenuAction, setActionMenuAction] = useState<CorrectiveAction | null>(null)
  const [selectedAction, setSelectedAction] = useState<CorrectiveAction | null>(null)
  const [openDeleteModal, setOpenDeleteModal] = useState(false)
  const [openCompleteModal, setOpenCompleteModal] = useState(false)
  const [openApproveModal, setOpenApproveModal] = useState(false)
  const [openRejectModal, setOpenRejectModal] = useState(false)
  const [openAttachmentsModal, setOpenAttachmentsModal] = useState(false)
  const [signature, setSignature] = useState('')
  const [approveSignature, setApproveSignature] = useState('')
  const [rejectReason, setRejectReason] = useState('')

  const correctiveActionSchema = v.object({
    description: v.pipe(
      v.string(),
      v.nonEmpty(shared.ActionDescriptionEnRequired || 'Action description (English) is required'),
      v.regex(ENGLISH_REGEX, shared.EnglishOnly || 'Must be in English characters only')
    ),
    descriptionAr: v.pipe(
      v.string(),
      v.nonEmpty(shared.ActionDescriptionArRequired || 'Action description (Arabic) is required'),
      v.regex(ARABIC_REGEX, shared.ArabicOnly || 'Must be in Arabic characters only')
    ),
    actionType: v.pipe(
      v.any(),
      v.check(val => val !== '' && val !== undefined, shared.ActionTypeRequired || 'Action type is required')
    ),
    priority: v.pipe(
      v.any(),
      v.check(val => val !== '' && val !== undefined, shared.PriorityRequired || 'Priority is required')
    ),
    assignmentType: v.union([v.literal('User'), v.literal('Department')]),
    assignedToUserName: v.nullish(v.string(), ''),
    assignedToUserId: v.nullish(v.string(), ''),
    assignedToDepartmentId: v.nullish(v.string(), ''),
    dueDate: v.pipe(
      v.any(),
      v.check(val => !!val, shared.DueDateRequired || 'Due date is required')
    ),
    investigationTaskId: v.optional(v.string(), '')
  })

  type FormValues = v.InferInput<typeof correctiveActionSchema>

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors }
  } = useForm<FormValues>({
    resolver: valibotResolver(correctiveActionSchema),
    defaultValues: {
      description: '',
      descriptionAr: '',
      actionType: '' as any,
      priority: '' as any,
      assignmentType: 'User',
      assignedToUserName: '',
      assignedToUserId: '',
      assignedToDepartmentId: '',
      dueDate: null as any,
      investigationTaskId: ''
    }
  })

  const assignmentType = watch('assignmentType')

  const fetchActions = useCallback(async () => {
    setLoading(true)

    try {
      const result = await getCorrectiveActions({
        page: page + 1,
        pageSize,
        searchTerm: searchTerm || undefined,
        status: statusFilter === 'all' ? undefined : String(statusFilter)
      })

      const paged = Array.isArray(result) ? { items: result, totalCount: result.length } : result

      setItems(paged.items as CorrectiveAction[])
      setTotalCount(paged.totalCount)
    } catch (error) {
      console.error('Failed to fetch corrective actions:', error)
      toast.error(shared.Error || 'Failed to load corrective actions')
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, searchTerm, statusFilter, shared.Error])

  // Debounce search: sync searchValue → searchTerm after 500ms
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchTerm(searchValue)
      setPage(0)
    }, 500)

    return () => clearTimeout(timer)
  }, [searchValue])

  useEffect(() => {
    fetchActions()
  }, [fetchActions])

  const handleOpen = (action?: CorrectiveAction) => {
    if (action) {
      setSelectedAction(action)
      reset({
        description: action.description,
        descriptionAr: action.descriptionAr,
        actionType: action.actionType,
        priority: action.priority,
        assignmentType: action.assignedToUserId ? 'User' : 'Department',
        assignedToUserId: action.assignedToUserId || undefined,
        assignedToUserName: action.assignedToUserName || undefined,
        assignedToDepartmentId: action.assignedToDepartmentId || undefined,
        dueDate: action.dueDate ? new Date(action.dueDate) : (null as any),
        investigationTaskId: action.investigationTaskId || ''
      })
    } else {
      setSelectedAction(null)
      reset({
        description: '',
        descriptionAr: '',
        actionType: '' as any,
        priority: '' as any,
        assignmentType: 'User',
        dueDate: new Date() as any,
        investigationTaskId: ''
      })
    }

    setOpenDialog(true)
  }

  const handleClose = () => {
    if (submitting) return
    setOpenDialog(false)
    setSelectedAction(null)
    reset()
  }

  const onSubmit = async (data: FormValues) => {
    if (data.assignmentType === 'User' && !data.assignedToUserName) {
      toast.error(shared.AssignedToRequired || 'Please select an assignee')

      return
    }

    if (data.assignmentType === 'Department' && !data.assignedToDepartmentId) {
      toast.error(shared.DepartmentRequired || 'Please select a department')

      return
    }

    if (!selectedAction && !data.investigationTaskId) {
      toast.error(shared.SelectInvestigation || 'Please select an investigation')

      return
    }

    setSubmitting(true)

    try {
      const payload: any = {
        description: data.description,
        descriptionAr: data.descriptionAr,
        actionType: Number(data.actionType),
        priority: Number(data.priority),
        assignedToUserId: data.assignmentType === 'User' ? data.assignedToUserId || null : null,
        assignedToDepartmentId: data.assignmentType === 'Department' ? data.assignedToDepartmentId || null : null,
        dueDate: data.dueDate ? (data.dueDate as Date).toISOString() : new Date().toISOString(),
        investigationTaskId: data.investigationTaskId
      }

      if (selectedAction) {
        payload.id = selectedAction.id
        payload.actionNumber = selectedAction.actionNumber
        await updateCorrectiveAction(selectedAction.id, payload)
        toast.success(shared.UpdatedSuccessfully || 'Action updated successfully')
      } else {
        await createCorrectiveAction(payload)
        toast.success(shared.AddedSuccessfully || 'Action added successfully')
      }

      fetchActions()
      handleClose()
    } catch (error: any) {
      toast.error(error?.response?.data?.message || shared.Error || 'Failed to process corrective action')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!actionMenuAction) return
    setSubmitting(true)

    try {
      await deleteCorrectiveAction(actionMenuAction.id)
      toast.success(shared.DeletedSuccessfully || 'Deleted successfully')
      setOpenDeleteModal(false)
      setActionMenuAction(null)
      fetchActions()
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Failed to delete')
    } finally {
      setSubmitting(false)
    }
  }

  const handleComplete = async () => {
    if (!actionMenuAction || !signature) {
      toast.error(shared.SignatureRequiredCFM || 'Please provide signature')

      return
    }

    setSubmitting(true)

    try {
      await completeCorrectiveAction(actionMenuAction.id, {
        completionSignature: signature,
        id: actionMenuAction.id,
        actionNumber: actionMenuAction.actionNumber
      })
      toast.success(shared.UpdatedSuccessfully || 'Action Completed')
      setOpenCompleteModal(false)
      setActionMenuAction(null)
      setSignature('')
      fetchActions()
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Failed to complete')
    } finally {
      setSubmitting(false)
    }
  }

  const handleApprove = async () => {
    if (!actionMenuAction || !approveSignature) {
      toast.error(shared.SignatureRequiredCFM || 'Please provide signature')

      return
    }

    setSubmitting(true)

    try {
      await approveCorrectiveAction(actionMenuAction.id, {
        id: actionMenuAction.id,
        actionNumber: actionMenuAction.actionNumber || '',
        approveSignature: approveSignature
      } as any)
      toast.success(shared.UpdatedSuccessfully || 'Action Approved')
      setOpenApproveModal(false)
      setActionMenuAction(null)
      setApproveSignature('')
      fetchActions()
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Failed to approve')
    } finally {
      setSubmitting(false)
    }
  }

  const handleReject = async () => {
    if (!actionMenuAction) return
    setSubmitting(true)

    try {
      await updateCorrectiveAction(actionMenuAction.id, {
        ...actionMenuAction,
        status: 5,
        rejectionReason: rejectReason
      } as any)
      toast.success(shared.ActionRejected || 'Action rejected and returned')
      setOpenRejectModal(false)
      setRejectReason('')
      setActionMenuAction(null)
      fetchActions()
    } catch (error) {
      toast.error('Failed to reject action')
    } finally {
      setSubmitting(false)
    }
  }

  // Action button helpers
  const handleStartTask = async (action: CorrectiveAction) => {
    try {
      await updateCorrectiveAction(action.id, { ...action, status: 2 } as any)
      toast.success(shared.TaskStarted || 'Task started')
      fetchActions()
    } catch {
      toast.error('Failed to start task')
    }
  }

  const handleCompleteClick = (action: CorrectiveAction) => {
    setOpenCompleteModal(true)
    setActionMenuAction(action)
  }

  const handleApproveClick = (action: CorrectiveAction) => {
    setOpenApproveModal(true)
    setActionMenuAction(action)
  }

  const handleRejectClick = (action: CorrectiveAction) => {
    setOpenRejectModal(true)
    setActionMenuAction(action)
  }

  const handleDeleteClick = (action: CorrectiveAction) => {
    setOpenDeleteModal(true)
    setActionMenuAction(action)
  }

  const handleAttachmentsClick = (action: CorrectiveAction) => {
    setActionMenuAction(action)
    setOpenAttachmentsModal(true)
  }

  const handleRefresh = () => fetchActions()

  const hasFilters = !!searchTerm || statusFilter !== 'all'

  if (loading && items.length === 0 && !searchTerm) {
    return (
      <Card
        elevation={0}
        sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden', borderRadius: '14px' }}
      >
        <CardContent
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            py: 12,
            gap: 1.5
          }}
        >
          <CircularProgress size={36} />
          <Typography variant='body2' color='text.secondary'>
            {shared.Loading || 'Loading...'}
          </Typography>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden', borderRadius: '14px' }}>
      {/* Page Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 2,
          px: 2.5,
          pt: 2.5,
          pb: 2
        }}
      >
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 0.5 }}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: '10px',
                bgcolor: 'primary.lighter',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <i
                className='ri-checkbox-circle-line'
                style={{ fontSize: 18, color: 'var(--mui-palette-primary-main)' }}
              />
            </Box>
            <Typography variant='h5' fontWeight={700}>
              {shared.CorrectiveActions || 'Corrective Actions (CAPA)'}
            </Typography>
          </Box>
          <Typography variant='body2' color='text.secondary' sx={{ ml: 6.25 }}>
            {shared.TotalCases || 'Total cases'}: {totalCount}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          <ExportButton
            fetcher={async () => {
              const result = await getCorrectiveActions({ pageSize: 10000 })
              return Array.isArray(result) ? result : (result.items ?? [])
            }}
            columns={correctiveActionExportColumns}
            filename='corrective-actions'
            sheetName='Corrective Actions'
            title='Corrective Actions Report'
            iconOnly
            langValue={locale}
            permission={PERMISSIONS.EXPORT.ANY}
          />
          <Tooltip title={shared.AddAction || 'Add Action'}>
            <IconButton
              onClick={() => handleOpen()}
              sx={{
                bgcolor: 'primary.main',
                color: 'white',
                borderRadius: '10px',
                width: 40,
                height: 40,
                '&:hover': { bgcolor: 'primary.dark' }
              }}
            >
              <i className='ri-add-line' style={{ fontSize: 20 }} />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Filter Bar */}
      <CorrectiveActionsFilterBar
        searchValue={searchValue}
        onSearchChange={v => setSearchValue(v)}
        statusFilter={statusFilter}
        onStatusFilterChange={v => {
          setStatusFilter(v)
          setPage(0)
        }}
        onRefresh={handleRefresh}
        totalCount={totalCount}
        loading={loading}
        locale={locale}
        shared={shared}
      />

      {/* Table */}
      <CorrectiveActionsTable
        items={items}
        totalCount={totalCount}
        page={page}
        pageSize={pageSize}
        onPageChange={p => setPage(p)}
        onPageSizeChange={s => {
          setPageSize(s)
          setPage(0)
        }}
        loading={loading}
        searchTerm={searchTerm}
        statusFilter={statusFilter}
        locale={locale}
        session={session}
        hasPermission={hasPermission}
        shared={shared}
        hasFilters={hasFilters}
        onStartTask={handleStartTask}
        onComplete={handleCompleteClick}
        onApprove={handleApproveClick}
        onReject={handleRejectClick}
        onDelete={handleDeleteClick}
        onAttachments={handleAttachmentsClick}
      />

      {/* All Dialogs */}
      <ActionDialogs
        openDialog={openDialog}
        handleClose={handleClose}
        submitting={submitting}
        selectedAction={selectedAction}
        actionMenuAction={actionMenuAction}
        openDeleteModal={openDeleteModal}
        setOpenDeleteModal={setOpenDeleteModal}
        openCompleteModal={openCompleteModal}
        setOpenCompleteModal={setOpenCompleteModal}
        openApproveModal={openApproveModal}
        setOpenApproveModal={setOpenApproveModal}
        openRejectModal={openRejectModal}
        setOpenRejectModal={setOpenRejectModal}
        openAttachmentsModal={openAttachmentsModal}
        setOpenAttachmentsModal={setOpenAttachmentsModal}
        handleDelete={handleDelete}
        handleComplete={handleComplete}
        handleApprove={handleApprove}
        handleReject={handleReject}
        signature={signature}
        setSignature={setSignature}
        approveSignature={approveSignature}
        setApproveSignature={setApproveSignature}
        rejectReason={rejectReason}
        setRejectReason={setRejectReason}
        locale={locale}
        shared={shared}
        control={control}
        errors={errors}
        assignmentType={assignmentType}
        watch={watch}
        setValue={setValue}
        handleSubmit={handleSubmit}
        onSubmit={onSubmit}
        fetchActions={fetchActions}
      />
    </Card>
  )
}

export default CorrectiveActionsListView
