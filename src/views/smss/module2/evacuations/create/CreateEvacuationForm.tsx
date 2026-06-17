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

import { createEvacuationAction } from '@/server/actions/evacuationActions'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import type {
  TeamAssignmentDto,
  EvacuationTemplateDto,
  ProcedureDto,
  AssemblyPointDto,
  CommunicationChannelDto
} from '../types/evacuation-contracts'
import { useEvacuationTranslations } from '@/hooks/useEvacuationTranslations'

// ─── Types ────────────────────────────────────────────────────────────────────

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

// ─── Field style ──────────────────────────────────────────────────────────────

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

// ─── Form values ──────────────────────────────────────────────────────────────

type CreateEvacuationFormValues = {
  type: string
  description: string
  scheduledDate: string
  targetTimeMinutes: string
}

// ─── Component ────────────────────────────────────────────────────────────────

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  ssrTeamAssignments?: TeamAssignmentDto[]
  ssrUsers?: UserOption[]
  ssrSites?: SiteOption[]
  ssrDepartments?: DepartmentOption[]
  ssrTemplates?: EvacuationTemplateDto[]
  onSuccess?: () => void
}

const CreateEvacuationForm = ({
  open,
  setOpen,
  ssrTeamAssignments = [],
  ssrUsers = [],
  ssrSites = [],
  ssrDepartments = [],
  ssrTemplates = [],
  onSuccess
}: Props) => {
  const { lang } = useParams() as { lang: 'ar' | 'en' }
  const isAr = lang === 'ar'
  const t = useEvacuationTranslations()
  const val = t?.form?.validation

  const CreateEvacuationSchema = v.object({
    type: v.pipe(v.string(), v.minLength(1, val?.typeRequired ?? 'Type is required')),
    description: v.pipe(v.string(), v.minLength(1, val?.descriptionRequired ?? 'Description is required')),
    scheduledDate: v.pipe(v.string(), v.minLength(1, val?.scheduledDateRequired ?? 'Scheduled date is required')),
    targetTimeMinutes: v.string()
  })

  const [submitError, setSubmitError] = useState<string | null>(null)

  // Templates — SSR-seeded, CSR fallback
  const [templates, setTemplates] = useState<EvacuationTemplateDto[]>(ssrTemplates)
  const [templatesLoading, setTemplatesLoading] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState<EvacuationTemplateDto | null>(null)
  const [generalProcedures, setGeneralProcedures] = useState<ProcedureDto[]>([])
  const [assemblyPoints, setAssemblyPoints] = useState<AssemblyPointDto[]>([])
  const [communicationChannels, setCommunicationChannels] = useState<CommunicationChannelDto[]>([])

  // Sites & Departments — SSR-seeded, CSR fallback
  const [sites, setSites] = useState<SiteOption[]>(ssrSites)
  const [departments, setDepartments] = useState<DepartmentOption[]>(ssrDepartments)
  const [lookupsLoading, setLookupsLoading] = useState(false)

  // Selected location (site) and department
  const [selectedSite, setSelectedSite] = useState<SiteOption | null>(null)
  const [selectedDepartment, setSelectedDepartment] = useState<DepartmentOption | null>(null)
  const [locationError, setLocationError] = useState('')

  // Users
  const [users, setUsers] = useState<UserOption[]>(ssrUsers)
  const [usersLoading, setUsersLoading] = useState(false)
  const [selectedMembers, setSelectedMembers] = useState<SelectedMember[]>([])
  const [pendingUser, setPendingUser] = useState<UserOption | null>(null)
  const [pendingRoleName, setPendingRoleName] = useState('')
  const [pendingRoleNameAr, setPendingRoleNameAr] = useState('')
  const [roleError, setRoleError] = useState('')

  const TYPE_OPTIONS = [
    { value: '0', label: t.type.drill },
    { value: '1', label: t.type.actual }
  ]

  const roleSuggestions = ssrTeamAssignments
    .filter(a => a.isActive)
    .map(a => ({ roleName: a.roleName, roleNameAr: a.roleNameAr }))
    .filter((r, i, arr) => arr.findIndex(x => x.roleName === r.roleName) === i)

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting }
  } = useForm<CreateEvacuationFormValues>({
    resolver: valibotResolver(CreateEvacuationSchema),
    defaultValues: { type: '', description: '', scheduledDate: '', targetTimeMinutes: '' }
  })

  const watchedType = watch('type')
  const isDrill = watchedType === '0'

  // Fetch active templates if SSR didn't provide them
  useEffect(() => {
    if (!open) return

    if (ssrTemplates.length > 0) {
      setTemplates(ssrTemplates)
    } else {
      setTemplatesLoading(true)
      import('@/libs/axios').then(({ default: ax }) =>
        ax
          .get('/Evacuation/templates/active')
          .then(res => {
            const raw = res.data




            setTemplates(Array.isArray(raw) ? raw : (raw?.items ?? []))
          })
          .catch(() => {})
          .finally(() => setTemplatesLoading(false))
      )
    }
  }, [open, ssrTemplates])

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

  useEffect(() => {
    if (open) {
      reset({ type: '', description: '', scheduledDate: '', targetTimeMinutes: '' })
      setSelectedTemplate(null)
      setGeneralProcedures([])
      setAssemblyPoints([])
      setCommunicationChannels([])
      setSelectedSite(null)
      setSelectedDepartment(null)
      setLocationError('')
      setSelectedMembers([])
      setPendingUser(null)
      setPendingRoleName('')
      setPendingRoleNameAr('')
      setRoleError('')
      setSubmitError(null)
    }
  }, [open, reset])

  const handleClose = () => {
    if (!isSubmitting) setOpen(false)
  }

  // Auto-populate team members from template roles matched against team assignments
  const autoPopulateTeamMembers = useCallback(
    (template: EvacuationTemplateDto) => {
      if (!template.roles?.length || !ssrTeamAssignments?.length || !users?.length) return
      const activeAssignments = ssrTeamAssignments.filter(a => a.isActive)
      const members: SelectedMember[] = []
      const addedUserIds = new Set<string>()

      for (const role of template.roles) {
        const assignment = activeAssignments.find(
          a => a.roleName.toLowerCase() === role.roleName.toLowerCase()
        )

        if (assignment) {
          const user = users.find(u => u.id === assignment.userId)

          if (user && !addedUserIds.has(user.id)) {
            addedUserIds.add(user.id)
            members.push({
              userId: user.id,
              fullName: user.fullName,
              fullNameAr: user.fullNameAr,
              roleName: assignment.roleName,
              roleNameAr: assignment.roleNameAr || assignment.roleName
            })
          }
        }
      }

      if (members.length > 0) setSelectedMembers(members)
    },
    [ssrTeamAssignments, users]
  )

  // When a template is selected, auto-fill all fields from template data
  const handleTemplateSelect = useCallback(
    (template: EvacuationTemplateDto | null) => {
      setSelectedTemplate(template)
      if (template) {
        const desc = template.emergencyType
        reset(prev => ({ ...prev, description: desc }))
        setGeneralProcedures(template.generalProcedures || [])
        setAssemblyPoints(template.assemblyPoints || [])
        setCommunicationChannels(template.communicationChannels || [])
        autoPopulateTeamMembers(template)
      } else {
        setGeneralProcedures([])
        setAssemblyPoints([])
        setCommunicationChannels([])
        setSelectedMembers([])
      }
    },
    [reset, autoPopulateTeamMembers]
  )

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

  const onSubmit = async (data: CreateEvacuationFormValues) => {
    if (!selectedSite) {
      setLocationError(t.form.validation.locationRequired)
      return
    }
    setLocationError('')
    setSubmitError(null)
    try {
      // Build location string: "SiteName - DepartmentName" or just "SiteName"
      const locationStr = selectedDepartment
        ? `${isAr ? selectedSite.nameAr : selectedSite.name} - ${isAr ? selectedDepartment.nameAr || selectedDepartment.name : selectedDepartment.name}`
        : isAr
          ? selectedSite.nameAr
          : selectedSite.name

      const result = await createEvacuationAction({
        type: Number(data.type),
        location: locationStr,
        description: data.description,
        scheduledDate: data.scheduledDate,
        targetTimeMinutes: data.targetTimeMinutes ? Number(data.targetTimeMinutes) : 0,
        templateId: selectedTemplate?.id ?? null,
        generalProcedures,
        assemblyPoints,
        communicationChannels,
        teamMemberIds: selectedMembers.map(m => m.userId),
        teamMemberRoles: selectedMembers.map(m => m.roleName)
      })
      if (!result.success) {
        setSubmitError(result.error || t.form.errors.createFailed)
        return
      }
      onSuccess?.()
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
      {/* Header */}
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
          <i className='ri-run-line' style={{ fontSize: 24, color: 'white' }} />
        </Box>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant='h5' fontWeight={700} sx={{ lineHeight: 1.2 }}>
            {t.form.createTitle}
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 0.5 }}>
            {t.form.createSubtitle}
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
            {/* ── Section 1: Basic Info ─────────────────────────────────── */}
            <Box sx={{ mb: 4 }}>
              <SectionHeader
                icon='ri-information-line'
                title={t.form.sections.basicInfo}
                subtitle={t.form.sections.basicInfoSubtitle}
              />
              <Grid container spacing={3}>
                {/* Template Selector */}
                <Grid size={{ xs: 12 }}>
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
                        label={t.form.fields.template}
                        placeholder={t.form.fields.templatePlaceholder}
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
                                {templatesLoading ? <CircularProgress size={16} /> : null}
                                {params.InputProps.endAdornment}
                              </>
                            )
                          }
                        }}
                      />
                    )}
                  />
                  {selectedTemplate && (
                    <Paper
                      elevation={0}
                      sx={{
                        mt: 1.5,
                        p: 2,
                        borderRadius: '12px',
                        border: '1.5px solid',
                        borderColor: 'warning.light',
                        bgcolor: 'warning.lighter',
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 1,
                        alignItems: 'center'
                      }}
                    >
                      <i className='ri-check-line' style={{ fontSize: 16, color: 'var(--mui-palette-warning-dark)' }} />
                      <Typography variant='caption' fontWeight={700} color='warning.dark'>
                        {t.form.templateSection.templateApplied}
                      </Typography>
                      <Chip
                        size='small'
                        label={
                          isAr
                            ? selectedTemplate.emergencyTypeAr || selectedTemplate.emergencyType
                            : selectedTemplate.emergencyType
                        }
                        sx={{
                          height: 20,
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          bgcolor: 'warning.light',
                          color: 'warning.dark'
                        }}
                      />
                      {selectedTemplate.generalProcedures?.length > 0 && (
                        <Chip
                          size='small'
                          icon={<i className='ri-list-ordered' style={{ fontSize: 11 }} />}
                          label={`${selectedTemplate.generalProcedures.length} ${t.form.templateSection.countProcedures}`}
                          sx={{ height: 20, fontSize: '0.72rem' }}
                        />
                      )}
                      {selectedTemplate.assemblyPoints?.length > 0 && (
                        <Chip
                          size='small'
                          icon={<i className='ri-map-pin-2-line' style={{ fontSize: 11 }} />}
                          label={`${selectedTemplate.assemblyPoints.length} ${t.form.templateSection.countAssemblyPoints}`}
                          sx={{ height: 20, fontSize: '0.72rem' }}
                        />
                      )}
                      {selectedTemplate.roles?.length > 0 && (
                        <Chip
                          size='small'
                          icon={<i className='ri-team-line' style={{ fontSize: 11 }} />}
                          label={`${selectedTemplate.roles.length} ${t.form.templateSection.countRoles}`}
                          sx={{ height: 20, fontSize: '0.72rem' }}
                        />
                      )}
                    </Paper>
                  )}
                </Grid>

                {/* Type */}
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name='type'
                    control={control}
                    render={({ field: { value, onChange } }) => (
                      <Autocomplete
                        options={TYPE_OPTIONS}
                        getOptionLabel={opt => opt.label}
                        value={TYPE_OPTIONS.find(o => o.value === value) || null}
                        onChange={(_, v) => onChange(v ? v.value : '')}
                        renderInput={params => (
                          <TextField
                            {...params}
                            fullWidth
                            label={t.form.fields.type}
                            error={!!errors.type}
                            helperText={errors.type?.message}
                            sx={fieldSx}
                          />
                        )}
                      />
                    )}
                  />
                </Grid>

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
              </Grid>
            </Box>

            {/* ── Section 2: Template Details ────────────────────────────── */}
            {(generalProcedures.length > 0 || assemblyPoints.length > 0 || communicationChannels.length > 0) && (
              <Box sx={{ mb: 4 }}>
                <SectionHeader
                  icon='ri-file-list-3-line'
                  title={t.form.templateSection.templateDetails}
                  subtitle={t.form.templateSection.autoPopulated}
                />

                {generalProcedures.length > 0 && (
                  <Box sx={{ mb: 3 }}>
                    <Typography
                      variant='subtitle2'
                      fontWeight={700}
                      color='text.primary'
                      sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}
                    >
                      <i className='ri-list-ordered' style={{ fontSize: 16 }} />
                      {t.form.procedures.title}
                      <Chip
                        size='small'
                        label={generalProcedures.length}
                        sx={{ height: 20, fontSize: '0.7rem', fontWeight: 700 }}
                      />
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      {generalProcedures.map((proc, idx) => (
                        <Paper
                          key={idx}
                          elevation={0}
                          sx={{
                            p: 1.5,
                            borderRadius: '10px',
                            border: '1px solid',
                            borderColor: 'divider',
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: 1.5
                          }}
                        >
                          <Box
                            sx={{
                              width: 24,
                              height: 24,
                              borderRadius: '50%',
                              bgcolor: 'primary.lighter',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                              mt: 0.25
                            }}
                          >
                            <Typography variant='caption' fontWeight={700} color='primary.main' sx={{ fontSize: '0.7rem' }}>
                              {proc.order || idx + 1}
                            </Typography>
                          </Box>
                          <Typography variant='body2' color='text.primary'>
                            {isAr ? proc.stepAr || proc.step : proc.step}
                          </Typography>
                        </Paper>
                      ))}
                    </Box>
                  </Box>
                )}

                {assemblyPoints.length > 0 && (
                  <Box sx={{ mb: 3 }}>
                    <Typography
                      variant='subtitle2'
                      fontWeight={700}
                      color='text.primary'
                      sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}
                    >
                      <i className='ri-map-pin-2-line' style={{ fontSize: 16 }} />
                      {t.form.assemblyPoints.title}
                      <Chip
                        size='small'
                        label={assemblyPoints.length}
                        sx={{ height: 20, fontSize: '0.7rem', fontWeight: 700 }}
                      />
                    </Typography>
                    <Grid container spacing={1.5}>
                      {assemblyPoints.map((pt, idx) => (
                        <Grid key={idx} size={{ xs: 12, md: 6 }}>
                          <Paper
                            elevation={0}
                            sx={{
                              p: 1.5,
                              borderRadius: '10px',
                              border: '1px solid',
                              borderColor: 'divider',
                              display: 'flex',
                              alignItems: 'flex-start',
                              gap: 1.5
                            }}
                          >
                            <Box
                              sx={{
                                width: 28,
                                height: 28,
                                borderRadius: '8px',
                                bgcolor: 'warning.lighter',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0
                              }}
                            >
                              <Typography variant='caption' fontWeight={700} color='warning.dark' sx={{ fontSize: '0.7rem' }}>
                                {idx + 1}
                              </Typography>
                            </Box>
                            <Box>
                              <Typography variant='body2' fontWeight={600}>
                                {isAr ? pt.nameAr || pt.name : pt.name}
                              </Typography>
                              {pt.location && (
                                <Typography variant='caption' color='text.secondary'>
                                  {pt.location}
                                </Typography>
                              )}
                            </Box>
                          </Paper>
                        </Grid>
                      ))}
                    </Grid>
                  </Box>
                )}

                {communicationChannels.length > 0 && (
                  <Box>
                    <Typography
                      variant='subtitle2'
                      fontWeight={700}
                      color='text.primary'
                      sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}
                    >
                      <i className='ri-community-line' style={{ fontSize: 16 }} />
                      {t.form.channels.title}
                      <Chip
                        size='small'
                        label={communicationChannels.length}
                        sx={{ height: 20, fontSize: '0.7rem', fontWeight: 700 }}
                      />
                    </Typography>
                    <Grid container spacing={1.5}>
                      {communicationChannels.map((ch, idx) => (
                        <Grid key={idx} size={{ xs: 12, md: 6 }}>
                          <Paper
                            elevation={0}
                            sx={{
                              p: 1.5,
                              borderRadius: '10px',
                              border: '1px solid',
                              borderColor: 'divider'
                            }}
                          >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                              <i className='ri-chat-3-line' style={{ fontSize: 14, opacity: 0.6 }} />
                              <Typography variant='body2' fontWeight={600}>
                                {isAr ? ch.channelAr || ch.channel : ch.channel}
                              </Typography>
                            </Box>
                            {ch.contact && (
                              <Typography variant='caption' color='text.secondary' sx={{ display: 'block', pl: 3 }}>
                                {ch.contact}
                              </Typography>
                            )}
                          </Paper>
                        </Grid>
                      ))}
                    </Grid>
                  </Box>
                )}
              </Box>
            )}

            {/* ── Section 3: Team Members ───────────────────────────────── */}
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
              <PermissionGate permission={PERMISSIONS.EVACUATION.CREATE}>
                <Button
                  type='submit'
                  variant='contained'
                  color='warning'
                  disabled={isSubmitting}
                  startIcon={
                    isSubmitting ? <CircularProgress size={16} color='inherit' /> : <i className='ri-add-line' />
                  }
                  sx={{ borderRadius: '10px', px: 4, py: 1.5, fontWeight: 600 }}
                >
                  {isSubmitting ? t.form.actions.creating : t.form.actions.create}
                </Button>
              </PermissionGate>
            </Box>
          </form>
        </Box>
      </DialogContent>
    </Dialog>
  )
}

export default CreateEvacuationForm
