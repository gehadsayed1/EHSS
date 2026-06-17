'use client'

import { useEffect, useState, useCallback } from 'react'
import {
  Dialog,
  DialogContent,
  Grid,
  TextField,
  Button,
  Box,
  Divider,
  Autocomplete,
  Typography,
  Alert,
  CircularProgress,
  IconButton,
  Chip,
  Tooltip,
  Paper
} from '@mui/material'
import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'
import { useParams } from 'next/navigation'

import { updateEvacuationAction } from '@/server/actions/evacuationActions'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import type {
  EvacuationDetailDto,
  TeamAssignmentDto,
  ProcedureDto,
  AssemblyPointDto,
  CommunicationChannelDto
} from '../types/evacuation-contracts'
import { useEvacuationTranslations } from '@/hooks/useEvacuationTranslations'

interface UserOption {
  id: string
  fullName: string
  fullNameAr: string
  userName: string
}
interface SiteOption {
  id: string
  name: string
  nameAr: string
}
interface DepartmentOption {
  id: string
  name: string
  nameAr?: string
}
interface SelectedMember {
  userId: string
  fullName: string
  fullNameAr: string
  roleName: string
  roleNameAr: string
}

const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px',
    '& fieldset': { borderColor: 'divider', borderWidth: '1.5px' },
    '&:hover fieldset': { borderColor: 'primary.light' },
    '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' }
  },
  '& .MuiInputLabel-root': { fontSize: '0.875rem' },
  '& .MuiOutlinedInput-input': { fontSize: '0.875rem' }
}

const SectionHeader = ({ icon, title, subtitle }: { icon: string; title: string; subtitle: string }) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      gap: 2,
      mb: 3,
      pb: 2,
      borderBottom: '1.5px solid',
      borderColor: 'divider'
    }}
  >
    <Box
      sx={{
        width: 38,
        height: 38,
        borderRadius: '12px',
        background: 'linear-gradient(135deg, var(--mui-palette-warning-light), var(--mui-palette-warning-dark))',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        boxShadow: '0 4px 12px rgba(var(--mui-palette-warning-mainChannel) / 0.3)'
      }}
    >
      <i className={icon} style={{ fontSize: 17, color: 'white' }} />
    </Box>
    <Box>
      <Typography variant='subtitle1' fontWeight={700} color='text.primary' sx={{ lineHeight: 1.2 }}>
        {title}
      </Typography>
      <Typography variant='caption' color='text.secondary'>
        {subtitle}
      </Typography>
    </Box>
  </Box>
)

type EditEvacuationFormValues = { description: string; scheduledDate: string; targetTimeMinutes: string }

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  evacuation: EvacuationDetailDto
  ssrTeamAssignments?: TeamAssignmentDto[]
  ssrUsers?: UserOption[]
  ssrSites?: SiteOption[]
  ssrDepartments?: DepartmentOption[]
  onSuccess: () => Promise<void>
}

const EditEvacuationForm = ({
  open,
  setOpen,
  evacuation,
  ssrTeamAssignments = [],
  ssrUsers = [],
  ssrSites = [],
  ssrDepartments = [],
  onSuccess
}: Props) => {
  const { lang } = useParams() as { lang: 'ar' | 'en' }
  const isAr = lang === 'ar'
  const t = useEvacuationTranslations()
  const val = t?.form?.validation

  const EditSchema = v.object({
    description: v.pipe(v.string(), v.minLength(1, val?.descriptionRequired ?? 'Description is required')),
    scheduledDate: v.pipe(v.string(), v.minLength(1, val?.scheduledDateRequired ?? 'Scheduled date is required')),
    targetTimeMinutes: v.string()
  })

  const [submitError, setSubmitError] = useState<string | null>(null)
  const [sites, setSites] = useState<SiteOption[]>(ssrSites)
  const [departments, setDepartments] = useState<DepartmentOption[]>(ssrDepartments)
  const [lookupsLoading, setLookupsLoading] = useState(false)
  const [selectedSite, setSelectedSite] = useState<SiteOption | null>(null)
  const [selectedDepartment, setSelectedDepartment] = useState<DepartmentOption | null>(null)
  const [locationError, setLocationError] = useState('')
  const [users, setUsers] = useState<UserOption[]>(ssrUsers)
  const [usersLoading, setUsersLoading] = useState(false)
  const [selectedMembers, setSelectedMembers] = useState<SelectedMember[]>([])
  const [pendingUser, setPendingUser] = useState<UserOption | null>(null)
  const [pendingRoleName, setPendingRoleName] = useState('')
  const [pendingRoleNameAr, setPendingRoleNameAr] = useState('')
  const [roleError, setRoleError] = useState('')
  const [editProcedures, setEditProcedures] = useState<ProcedureDto[]>([])
  const [editAssemblyPoints, setEditAssemblyPoints] = useState<AssemblyPointDto[]>([])
  const [editCommunicationChannels, setEditCommunicationChannels] = useState<CommunicationChannelDto[]>([])

  const isDrill = evacuation.type === 0

  const roleSuggestions = ssrTeamAssignments
    .filter(a => a.isActive)
    .map(a => ({ roleName: a.roleName, roleNameAr: a.roleNameAr }))
    .filter((r, i, arr) => arr.findIndex(x => x.roleName === r.roleName) === i)

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<EditEvacuationFormValues>({
    resolver: valibotResolver(EditSchema),
    defaultValues: { description: '', scheduledDate: '', targetTimeMinutes: '' }
  })

  // Fetch Sites + Departments if SSR didn't provide them
  useEffect(() => {
    if (!open) return
    if (ssrSites.length > 0) {
      setSites(ssrSites)
    } else {
      setLookupsLoading(true)
      import('@/libs/axios').then(({ default: ax }) =>
        Promise.all([
          ax.get('/Sites/paged?Page=1&PageSize=500').catch(() => ({ data: { items: [] } })),
          ax.get('/Departments/paged?Page=1&PageSize=500').catch(() => ({ data: { items: [] } }))
        ])
          .then(([sitesRes, deptsRes]) => {
            const rawSites = sitesRes.data?.items ?? sitesRes.data?.data ?? sitesRes.data ?? []
            const rawDepts = deptsRes.data?.items ?? deptsRes.data?.data ?? deptsRes.data ?? []
            setSites(
              (Array.isArray(rawSites) ? rawSites : []).map((s: any) => ({
                id: s.id,
                name: s.name || s.id,
                nameAr: s.nameAr || s.name || s.id
              }))
            )
            setDepartments(
              (Array.isArray(rawDepts) ? rawDepts : []).map((d: any) => ({
                id: d.id,
                name: d.name || d.id,
                nameAr: d.nameAr || d.name
              }))
            )
          })
          .finally(() => setLookupsLoading(false))
      )
    }
    if (ssrDepartments.length > 0) setDepartments(ssrDepartments)
  }, [open, ssrSites, ssrDepartments])

  // Fetch users if SSR didn't provide them
  useEffect(() => {
    if (open && ssrUsers.length === 0) {
      setUsersLoading(true)
      import('@/libs/axios').then(({ default: ax }) =>
        ax
          .get('/Users/paged?Page=1&PageSize=500')
          .then(res => {
            const raw = res.data?.data ?? res.data?.items ?? res.data ?? []
            setUsers(
              (Array.isArray(raw) ? raw : []).map((u: any) => ({
                id: u.id,
                fullName: u.fullName || u.userName || u.id,
                fullNameAr: u.fullNameAr || u.fullName || u.userName || u.id,
                userName: u.userName || u.id
              }))
            )
          })
          .catch(() => {})
          .finally(() => setUsersLoading(false))
      )
    } else if (ssrUsers.length > 0) setUsers(ssrUsers)
  }, [open, ssrUsers])

  // Seed form when dialog opens
  useEffect(() => {
    if (!open) return
    const scheduledFormatted = evacuation.triggeredAt ? new Date(evacuation.triggeredAt).toISOString().slice(0, 16) : ''
    reset({
      description: evacuation.description || '',
      scheduledDate: scheduledFormatted,
      targetTimeMinutes: evacuation.targetTimeMinutes ? String(evacuation.targetTimeMinutes) : ''
    })

    // Try to match current location to a site
    const matchedSite = sites.find(
      s =>
        s.name === evacuation.location ||
        s.nameAr === evacuation.location ||
        evacuation.location?.startsWith(s.name) ||
        evacuation.location?.startsWith(s.nameAr)
    )
    setSelectedSite(matchedSite ?? null)
    setSelectedDepartment(null)
    setLocationError('')

    const existing: SelectedMember[] = (evacuation.teamMembers ?? []).map(m => ({
      userId: m.memberId,
      fullName: m.memberName,
      fullNameAr: m.memberNameAr || m.memberName,
      roleName: m.roleName,
      roleNameAr: m.roleNameAr || m.roleName
    }))
    setSelectedMembers(existing)
    setEditProcedures(evacuation.generalProcedures || [])
    setEditAssemblyPoints(evacuation.assemblyPoints || [])
    setEditCommunicationChannels(evacuation.communicationChannels || [])
    setPendingUser(null)
    setPendingRoleName('')
    setPendingRoleNameAr('')
    setRoleError('')
    setSubmitError(null)
  }, [open, evacuation, reset, sites])

  const handleClose = () => {
    if (!isSubmitting) setOpen(false)
  }
  const selectedUserIds = new Set(selectedMembers.map(m => m.userId))
  const availableUsers = users.filter(u => !selectedUserIds.has(u.id))

  const handleAddMember = useCallback(() => {
    if (!pendingUser) return
    if (!pendingRoleName.trim()) {
      setRoleError(t.form.validation.roleRequired)
      return
    }
    setRoleError('')
    setSelectedMembers(prev => [
      ...prev,
      {
        userId: pendingUser.id,
        fullName: pendingUser.fullName,
        fullNameAr: pendingUser.fullNameAr,
        roleName: pendingRoleName.trim(),
        roleNameAr: pendingRoleNameAr.trim() || pendingRoleName.trim()
      }
    ])
    setPendingUser(null)
    setPendingRoleName('')
    setPendingRoleNameAr('')
  }, [pendingUser, pendingRoleName, pendingRoleNameAr, t])

  const handleRemoveMember = useCallback((userId: string) => {
    setSelectedMembers(prev => prev.filter(m => m.userId !== userId))
  }, [])

  // ─── Editable template field helpers ──────────────────────────────────

  const handleAddProcedure = useCallback(() => {
    setEditProcedures(prev => [...prev, { step: '', stepAr: '', order: prev.length }])
  }, [])

  const handleRemoveProcedure = useCallback((index: number) => {
    setEditProcedures(prev => prev.filter((_, i) => i !== index))
  }, [])

  const handleProcedureChange = useCallback(
    (index: number, field: 'step' | 'stepAr', value: string) => {
      setEditProcedures(prev => prev.map((p, i) => (i === index ? { ...p, [field]: value } : p)))
    },
    []
  )

  const handleAddAssemblyPoint = useCallback(() => {
    setEditAssemblyPoints(prev => [...prev, { name: '', nameAr: '', location: '' }])
  }, [])

  const handleRemoveAssemblyPoint = useCallback((index: number) => {
    setEditAssemblyPoints(prev => prev.filter((_, i) => i !== index))
  }, [])

  const handleAssemblyPointChange = useCallback(
    (index: number, field: 'name' | 'nameAr' | 'location', value: string) => {
      setEditAssemblyPoints(prev => prev.map((p, i) => (i === index ? { ...p, [field]: value } : p)))
    },
    []
  )

  const handleAddChannel = useCallback(() => {
    setEditCommunicationChannels(prev => [...prev, { channel: '', channelAr: '', contact: '' }])
  }, [])

  const handleRemoveChannel = useCallback((index: number) => {
    setEditCommunicationChannels(prev => prev.filter((_, i) => i !== index))
  }, [])

  const handleChannelChange = useCallback(
    (index: number, field: 'channel' | 'channelAr' | 'contact', value: string) => {
      setEditCommunicationChannels(prev => prev.map((c, i) => (i === index ? { ...c, [field]: value } : c)))
    },
    []
  )

  const onSubmit = async (data: EditEvacuationFormValues) => {
    if (!selectedSite) {
      setLocationError(t.form.validation.locationRequired)
      return
    }
    setLocationError('')
    setSubmitError(null)
    try {
      const locationStr = selectedDepartment
        ? `${isAr ? selectedSite.nameAr : selectedSite.name} - ${isAr ? selectedDepartment.nameAr || selectedDepartment.name : selectedDepartment.name}`
        : isAr
          ? selectedSite.nameAr
          : selectedSite.name

      const result = await updateEvacuationAction(evacuation.id, {
        id: evacuation.id,
        location: locationStr,
        description: data.description,
        scheduledDate: data.scheduledDate,
        targetTimeMinutes: data.targetTimeMinutes ? Number(data.targetTimeMinutes) : 0,
        templateId: evacuation.templateId,
        generalProcedures: editProcedures.map((p, i) => ({ ...p, order: i })),
        assemblyPoints: editAssemblyPoints,
        communicationChannels: editCommunicationChannels,
        teamMemberIds: selectedMembers.map(m => m.userId),
        teamMemberRoles: selectedMembers.map(m => m.roleName)
      })
      if (!result.success) {
        setSubmitError(result.error || t.form.errors.updateFailed)
        return
      }
      await onSuccess()
      handleClose()
    } catch {
      setSubmitError(t.form.errors.unexpectedError)
    }
  }

  return (
    <Dialog
      fullWidth
      open={open}
      onClose={handleClose}
      maxWidth='md'
      scroll='body'
      PaperProps={{ sx: { borderRadius: '16px', overflow: 'hidden', bgcolor: 'background.paper' } }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 2,
          p: 4,
          borderBottom: '1px solid',
          borderColor: 'divider'
        }}
      >
        <Box
          sx={{
            width: 50,
            height: 50,
            borderRadius: '14px',
            background: 'linear-gradient(135deg, var(--mui-palette-warning-light), var(--mui-palette-warning-dark))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: '0 4px 12px rgba(var(--mui-palette-warning-mainChannel) / 0.35)'
          }}
        >
          <i className='ri-edit-line' style={{ fontSize: 24, color: 'white' }} />
        </Box>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant='h5' fontWeight={700} sx={{ lineHeight: 1.2 }}>
            {t.form.editTitle}
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 0.5 }}>
            {evacuation.evacuationNumber}
          </Typography>
        </Box>
      </Box>

      <DialogContent sx={{ p: 0 }}>
        <Box sx={{ p: 4 }}>
          {submitError && (
            <Alert severity='error' sx={{ mb: 3, borderRadius: '10px' }} onClose={() => setSubmitError(null)}>
              {submitError}
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)}>
            <Box sx={{ mb: 4 }}>
              <SectionHeader
                icon='ri-information-line'
                title={t.form.sections.basicInfo}
                subtitle={t.form.sections.basicInfoSubtitle}
              />
              <Grid container spacing={3}>
                {/* Scheduled Date */}
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name='scheduledDate'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        type='datetime-local'
                        label={t.form.fields.scheduledDate}
                        error={!!errors.scheduledDate}
                        helperText={errors.scheduledDate?.message}
                        slotProps={{ inputLabel: { shrink: true } }}
                        sx={fieldSx}
                      />
                    )}
                  />
                </Grid>

                {/* Target Time — drills only */}
                {isDrill && (
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Controller
                      name='targetTimeMinutes'
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          fullWidth
                          type='number'
                          label={t.form.fields.targetTimeMinutes}
                          error={!!errors.targetTimeMinutes}
                          helperText={errors.targetTimeMinutes?.message}
                          slotProps={{ input: { inputProps: { min: 1 } } }}
                          sx={fieldSx}
                        />
                      )}
                    />
                  </Grid>
                )}

                {/* Location — Sites dropdown */}
                <Grid size={{ xs: 12, md: 6 }}>
                  <Autocomplete
                    options={sites}
                    loading={lookupsLoading}
                    getOptionLabel={opt => (isAr ? opt.nameAr || opt.name : opt.name)}
                    isOptionEqualToValue={(o, v) => o.id === v.id}
                    value={selectedSite}
                    onChange={(_, v) => {
                      setSelectedSite(v)
                      setLocationError('')
                    }}
                    renderOption={(props, opt) => (
                      <li {...props} key={opt.id}>
                        <Box>
                          <Typography variant='body2' fontWeight={600}>
                            {isAr ? opt.nameAr || opt.name : opt.name}
                          </Typography>
                          <Typography variant='caption' color='text.secondary'>
                            {isAr ? opt.name : opt.nameAr}
                          </Typography>
                        </Box>
                      </li>
                    )}
                    renderInput={params => (
                      <TextField
                        {...params}
                        fullWidth
                        label={t.form.fields.site}
                        error={!!locationError}
                        helperText={locationError}
                        sx={fieldSx}
                        slotProps={{
                          input: {
                            ...params.InputProps,
                            startAdornment: (
                              <>
                                <i
                                  className='ri-map-pin-line'
                                  style={{ fontSize: 15, opacity: 0.5, marginLeft: 8, marginRight: 4 }}
                                />
                                {params.InputProps.startAdornment}
                              </>
                            )
                          }
                        }}
                      />
                    )}
                  />
                </Grid>

                {/* Department — optional */}
                <Grid size={{ xs: 12, md: 6 }}>
                  <Autocomplete
                    options={departments}
                    loading={lookupsLoading}
                    getOptionLabel={opt => (isAr ? opt.nameAr || opt.name : opt.name)}
                    isOptionEqualToValue={(o, v) => o.id === v.id}
                    value={selectedDepartment}
                    onChange={(_, v) => setSelectedDepartment(v)}
                    renderOption={(props, opt) => (
                      <li {...props} key={opt.id}>
                        <Box>
                          <Typography variant='body2' fontWeight={600}>
                            {isAr ? opt.nameAr || opt.name : opt.name}
                          </Typography>
                          {opt.nameAr && (
                            <Typography variant='caption' color='text.secondary'>
                              {isAr ? opt.name : opt.nameAr}
                            </Typography>
                          )}
                        </Box>
                      </li>
                    )}
                    renderInput={params => (
                      <TextField
                        {...params}
                        fullWidth
                        label={t.form.fields.department}
                        sx={fieldSx}
                        slotProps={{
                          input: {
                            ...params.InputProps,
                            startAdornment: (
                              <>
                                <i
                                  className='ri-building-4-line'
                                  style={{ fontSize: 15, opacity: 0.5, marginLeft: 8, marginRight: 4 }}
                                />
                                {params.InputProps.startAdornment}
                              </>
                            )
                          }
                        }}
                      />
                    )}
                  />
                </Grid>

                {/* Description */}
                <Grid size={{ xs: 12 }}>
                  <Controller
                    name='description'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        multiline
                        rows={3}
                        label={t.form.fields.description}
                        error={!!errors.description}
                        helperText={errors.description?.message}
                        sx={fieldSx}
                      />
                    )}
                  />
                </Grid>
              </Grid>
            </Box>

            {/* ── General Procedures (editable) ───────────────────────── */}
            <Box sx={{ mb: 4 }}>
              <SectionHeader
                icon='ri-list-ordered'
                title={t.form.procedures.title}
                subtitle={t.form.procedures.subtitle}
              />
              {editProcedures.length === 0 ? (
                <Box
                  sx={{
                    textAlign: 'center',
                    py: 3,
                    border: '1px dashed',
                    borderColor: 'divider',
                    borderRadius: '10px',
                    mb: 2
                  }}
                >
                  <Typography variant='body2' color='text.disabled'>
                    {t.form.procedures.empty}
                  </Typography>
                </Box>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mb: 2 }}>
                  {editProcedures.map((proc, idx) => (
                    <Paper
                      key={idx}
                      elevation={0}
                      sx={{
                        p: 2,
                        borderRadius: '10px',
                        border: '1px solid',
                        borderColor: 'divider'
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                        <Chip
                          label={`${t.form.procedures.step} ${idx + 1}`}
                          size='small'
                          color='primary'
                          variant='outlined'
                          sx={{ fontWeight: 700 }}
                        />
                        <Box sx={{ ml: 'auto' }}>
                          <Tooltip title={t.common.delete}>
                            <IconButton
                              size='small'
                              color='error'
                              onClick={() => handleRemoveProcedure(idx)}
                            >
                              <i className='ri-delete-bin-line' style={{ fontSize: 14 }} />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </Box>
                      <Grid container spacing={2}>
                        <Grid size={{ xs: 12, sm: 6 }}>
                          <TextField
                            fullWidth
                            size='small'
                            label={`${t.form.procedures.stepEn} ${idx + 1}`}
                            value={proc.step}
                            onChange={e => handleProcedureChange(idx, 'step', e.target.value)}
                            sx={fieldSx}
                          />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                          <TextField
                            fullWidth
                            size='small'
                            label={`${t.form.procedures.stepAr} ${idx + 1}`}
                            value={proc.stepAr}
                            onChange={e => handleProcedureChange(idx, 'stepAr', e.target.value)}
                            sx={fieldSx}
                          />
                        </Grid>
                      </Grid>
                    </Paper>
                  ))}
                </Box>
              )}
              <Button
                variant='outlined'
                size='small'
                color='primary'
                startIcon={<i className='ri-add-line' />}
                onClick={handleAddProcedure}
                sx={{ borderRadius: '8px' }}
              >
                {t.form.procedures.add}
              </Button>
            </Box>

            {/* ── Assembly Points (editable) ──────────────────────────── */}
            <Box sx={{ mb: 4 }}>
              <SectionHeader
                icon='ri-map-pin-2-line'
                title={t.form.assemblyPoints.title}
                subtitle={t.form.assemblyPoints.subtitle}
              />
              {editAssemblyPoints.length === 0 ? (
                <Box
                  sx={{
                    textAlign: 'center',
                    py: 3,
                    border: '1px dashed',
                    borderColor: 'divider',
                    borderRadius: '10px',
                    mb: 2
                  }}
                >
                  <Typography variant='body2' color='text.disabled'>
                    {t.form.assemblyPoints.empty}
                  </Typography>
                </Box>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mb: 2 }}>
                  {editAssemblyPoints.map((pt, idx) => (
                    <Paper
                      key={idx}
                      elevation={0}
                      sx={{
                        p: 2,
                        borderRadius: '10px',
                        border: '1px solid',
                        borderColor: 'divider'
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                        <Chip
                          label={`${t.form.assemblyPoints.point} ${idx + 1}`}
                          size='small'
                          color='warning'
                          variant='outlined'
                          sx={{ fontWeight: 700 }}
                        />
                        <Box sx={{ ml: 'auto' }}>
                          <Tooltip title={t.common.delete}>
                            <IconButton
                              size='small'
                              color='error'
                              onClick={() => handleRemoveAssemblyPoint(idx)}
                            >
                              <i className='ri-delete-bin-line' style={{ fontSize: 14 }} />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </Box>
                      <Grid container spacing={2}>
                        <Grid size={{ xs: 12, sm: 4 }}>
                          <TextField
                            fullWidth
                            size='small'
                            label={t.form.assemblyPoints.nameEn}
                            value={pt.name}
                            onChange={e => handleAssemblyPointChange(idx, 'name', e.target.value)}
                            sx={fieldSx}
                          />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 4 }}>
                          <TextField
                            fullWidth
                            size='small'
                            label={t.form.assemblyPoints.nameAr}
                            value={pt.nameAr}
                            onChange={e => handleAssemblyPointChange(idx, 'nameAr', e.target.value)}
                            sx={fieldSx}
                          />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 4 }}>
                          <TextField
                            fullWidth
                            size='small'
                            label={t.form.assemblyPoints.location}
                            value={pt.location || ''}
                            onChange={e => handleAssemblyPointChange(idx, 'location', e.target.value)}
                            sx={fieldSx}
                          />
                        </Grid>
                      </Grid>
                    </Paper>
                  ))}
                </Box>
              )}
              <Button
                variant='outlined'
                size='small'
                color='warning'
                startIcon={<i className='ri-add-line' />}
                onClick={handleAddAssemblyPoint}
                sx={{ borderRadius: '8px' }}
              >
                {t.form.assemblyPoints.add}
              </Button>
            </Box>

            {/* ── Communication Channels (editable) ───────────────────── */}
            <Box sx={{ mb: 4 }}>
              <SectionHeader
                icon='ri-community-line'
                title={t.form.channels.title}
                subtitle={t.form.channels.subtitle}
              />
              {editCommunicationChannels.length === 0 ? (
                <Box
                  sx={{
                    textAlign: 'center',
                    py: 3,
                    border: '1px dashed',
                    borderColor: 'divider',
                    borderRadius: '10px',
                    mb: 2
                  }}
                >
                  <Typography variant='body2' color='text.disabled'>
                    {t.form.channels.empty}
                  </Typography>
                </Box>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mb: 2 }}>
                  {editCommunicationChannels.map((ch, idx) => (
                    <Paper
                      key={idx}
                      elevation={0}
                      sx={{
                        p: 2,
                        borderRadius: '10px',
                        border: '1px solid',
                        borderColor: 'divider'
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                        <Chip
                          label={`${t.form.channels.label} ${idx + 1}`}
                          size='small'
                          color='secondary'
                          variant='outlined'
                          sx={{ fontWeight: 700 }}
                        />
                        <Box sx={{ ml: 'auto' }}>
                          <Tooltip title={t.common.delete}>
                            <IconButton
                              size='small'
                              color='error'
                              onClick={() => handleRemoveChannel(idx)}
                            >
                              <i className='ri-delete-bin-line' style={{ fontSize: 14 }} />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </Box>
                      <Grid container spacing={2}>
                        <Grid size={{ xs: 12, sm: 4 }}>
                          <TextField
                            fullWidth
                            size='small'
                            label={t.form.channels.channelEn}
                            value={ch.channel}
                            onChange={e => handleChannelChange(idx, 'channel', e.target.value)}
                            sx={fieldSx}
                          />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 4 }}>
                          <TextField
                            fullWidth
                            size='small'
                            label={t.form.channels.channelAr}
                            value={ch.channelAr}
                            onChange={e => handleChannelChange(idx, 'channelAr', e.target.value)}
                            sx={fieldSx}
                          />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 4 }}>
                          <TextField
                            fullWidth
                            size='small'
                            label={t.form.channels.contact}
                            value={ch.contact || ''}
                            onChange={e => handleChannelChange(idx, 'contact', e.target.value)}
                            sx={fieldSx}
                          />
                        </Grid>
                      </Grid>
                    </Paper>
                  ))}
                </Box>
              )}
              <Button
                variant='outlined'
                size='small'
                color='secondary'
                startIcon={<i className='ri-add-line' />}
                onClick={handleAddChannel}
                sx={{ borderRadius: '8px' }}
              >
                {t.form.channels.add}
              </Button>
            </Box>

            {/* Team Members */}
            <Box sx={{ mb: 4 }}>
              <SectionHeader
                icon='ri-team-line'
                title={t.form.sections.teamMembers}
                subtitle={t.form.sections.teamMembersSubtitle}
              />
              <Box
                sx={{
                  p: 2.5,
                  borderRadius: '12px',
                  border: '1px solid',
                  borderColor: 'divider',
                  bgcolor: 'action.hover',
                  mb: 2
                }}
              >
                <Typography
                  variant='caption'
                  fontWeight={700}
                  color='text.secondary'
                  sx={{ display: 'block', mb: 1.5, textTransform: 'uppercase', letterSpacing: 0.5 }}
                >
                  {t.form.members.add}
                </Typography>
                <Grid container spacing={2} alignItems='flex-start'>
                  <Grid size={{ xs: 12, md: 5 }}>
                    <Autocomplete
                      size='small'
                      options={availableUsers}
                      loading={usersLoading}
                      getOptionLabel={opt =>
                        isAr ? `${opt.fullNameAr} (${opt.fullName})` : `${opt.fullName} (${opt.fullNameAr})`
                      }
                      isOptionEqualToValue={(o, v) => o.id === v.id}
                      value={pendingUser}
                      onChange={(_, v) => {
                        setPendingUser(v)
                        setRoleError('')
                      }}
                      renderOption={(props, opt) => (
                        <li {...props} key={opt.id}>
                          <Box>
                            <Typography variant='body2' fontWeight={600}>
                              {isAr ? opt.fullNameAr : opt.fullName}
                            </Typography>
                            <Typography variant='caption' color='text.secondary'>
                              {isAr ? opt.fullName : opt.fullNameAr}
                            </Typography>
                          </Box>
                        </li>
                      )}
                      renderInput={params => (
                        <TextField
                          {...params}
                          label={t.form.members.selectEmployee}
                          sx={fieldSx}
                          slotProps={{
                            input: {
                              ...params.InputProps,
                              endAdornment: (
                                <>
                                  {usersLoading ? <CircularProgress size={16} /> : null}
                                  {params.InputProps.endAdornment}
                                </>
                              )
                            }
                          }}
                        />
                      )}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 3 }}>
                    <Autocomplete
                      size='small'
                      freeSolo
                      options={roleSuggestions.map(r => r.roleName)}
                      value={pendingRoleName}
                      onInputChange={(_, v) => {
                        setPendingRoleName(v)
                        setRoleError('')
                      }}
                      renderInput={params => (
                        <TextField
                          {...params}
                          label={t.form.members.roleEn}
                          error={!!roleError}
                          helperText={roleError}
                          sx={{ ...fieldSx, '& .MuiOutlinedInput-input': { direction: 'ltr' } }}
                        />
                      )}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 3 }}>
                    <Autocomplete
                      size='small'
                      freeSolo
                      options={roleSuggestions.map(r => r.roleNameAr)}
                      value={pendingRoleNameAr}
                      onInputChange={(_, v) => setPendingRoleNameAr(v)}
                      renderInput={params => (
                        <TextField
                          {...params}
                          label={t.form.members.roleAr}
                          sx={{ ...fieldSx, '& .MuiOutlinedInput-input': { direction: 'rtl' } }}
                        />
                      )}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 1 }}>
                    <Tooltip title={t.form.members.addBtn} arrow>
                      <span>
                        <Button
                          variant='contained'
                          color='warning'
                          disabled={!pendingUser || !pendingRoleName.trim()}
                          onClick={handleAddMember}
                          sx={{ borderRadius: '10px', minWidth: 0, width: '100%', height: 40, p: 0 }}
                        >
                          <i className='ri-add-line' style={{ fontSize: 18 }} />
                        </Button>
                      </span>
                    </Tooltip>
                  </Grid>
                </Grid>
              </Box>

              {selectedMembers.length > 0 ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {selectedMembers.map((member, idx) => (
                    <Box
                      key={member.userId}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 2,
                        p: 1.5,
                        borderRadius: '10px',
                        border: '1px solid',
                        borderColor: 'success.light',
                        bgcolor: 'success.lighter'
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flex: 1, minWidth: 0 }}>
                        <Box
                          sx={{
                            width: 24,
                            height: 24,
                            borderRadius: '50%',
                            bgcolor: 'success.main',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}
                        >
                          <Typography variant='caption' fontWeight={700} sx={{ color: 'white', fontSize: '0.65rem' }}>
                            {idx + 1}
                          </Typography>
                        </Box>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography variant='body2' fontWeight={700} noWrap>
                            {isAr ? member.fullNameAr : member.fullName}
                          </Typography>
                          <Typography variant='caption' color='text.secondary' noWrap>
                            {isAr ? member.fullName : member.fullNameAr}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', ml: 'auto' }}>
                          <Chip
                            size='small'
                            label={isAr ? member.roleNameAr || member.roleName : member.roleName}
                            sx={{
                              height: 22,
                              fontSize: '0.72rem',
                              fontWeight: 600,
                              bgcolor: 'success.light',
                              color: 'success.dark'
                            }}
                          />
                        </Box>
                      </Box>
                      <Tooltip title={t.form.members.remove} arrow>
                        <IconButton
                          size='small'
                          color='error'
                          onClick={() => handleRemoveMember(member.userId)}
                          sx={{ flexShrink: 0 }}
                        >
                          <i className='ri-close-line' style={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  ))}
                </Box>
              ) : (
                <Box
                  sx={{
                    textAlign: 'center',
                    py: 3,
                    border: '1px dashed',
                    borderColor: 'divider',
                    borderRadius: '10px'
                  }}
                >
                  <i className='ri-team-line' style={{ fontSize: 28, opacity: 0.2 }} />
                  <Typography variant='body2' color='text.disabled' sx={{ mt: 0.5 }}>
                    {t.form.members.noMembers}
                  </Typography>
                </Box>
              )}
            </Box>

            <Divider sx={{ mb: 3 }} />
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
              <Button
                type='button'
                variant='outlined'
                color='secondary'
                onClick={handleClose}
                disabled={isSubmitting}
                sx={{ borderRadius: '10px', px: 4, py: 1.5, fontWeight: 600 }}
              >
                {t.form.actions.cancel}
              </Button>
              <PermissionGate permission={PERMISSIONS.EVACUATION.EDIT}>
                <Button
                  type='submit'
                  variant='contained'
                  color='warning'
                  disabled={isSubmitting}
                  startIcon={
                    isSubmitting ? <CircularProgress size={16} color='inherit' /> : <i className='ri-save-line' />
                  }
                  sx={{ borderRadius: '10px', px: 4, py: 1.5, fontWeight: 600 }}
                >
                  {isSubmitting ? t.form.actions.saving : t.form.actions.save}
                </Button>
              </PermissionGate>
            </Box>
          </form>
        </Box>
      </DialogContent>
    </Dialog>
  )
}

export default EditEvacuationForm
