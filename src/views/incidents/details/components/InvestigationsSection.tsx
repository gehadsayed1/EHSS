'use client'

import React, { useState } from 'react'

import {
  Typography,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Chip,
  Box,
  Button,
  TextField,
  Grid,
  Paper,
  Divider,
  CircularProgress,
  InputAdornment,
  Tabs,
  Tab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Tooltip,
  Autocomplete,
  TablePagination
} from '@mui/material'

import { useForm, Controller } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'
import { toast } from 'react-hot-toast'

import type { InvestigationDetails, InvestigationPayload } from '@/types/incidents'
import { createInvestigation, getInvestigations } from '@/services/incident'
import { getDepartments, getSites } from '@/services/departmentService'
import UserAutocomplete from '@/components/ssmsComponents/UserAutocomplete'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import InvestigationDetailsDrawer from './InvestigationDetailsDrawer'
import { useAppPermission } from '@/hooks/usePermissions'

import { PERMISSIONS } from '@/features/permissions/constants/permissions'

type Props = {
  incidentId: string
  investigations: InvestigationDetails[]
  dictionary: any
  locale: string
  onExport?: () => void
  exporting?: boolean
  onSuccess?: () => void
}

const schema = v.object({
  title: v.pipe(v.string(), v.nonEmpty('Title is required')),
  titleAr: v.optional(v.string(), ''),
  location: v.optional(v.string(), ''),
  locationAr: v.optional(v.string(), ''),
  startDate: v.pipe(v.string(), v.nonEmpty('Start date is required')),
  dueDate: v.pipe(v.string(), v.nonEmpty('Due date is required')),
  investigator: v.nullable(v.any()),
  teamMembers: v.array(v.any())
})

type FormData = v.InferInput<typeof schema>

const InvestigationsSection = ({
  incidentId,
  investigations: initialInvestigations,
  dictionary,
  locale,
  onExport,
  exporting = false,
  onSuccess
}: Props) => {
  const { hasPermission } = useAppPermission()
  const [showForm, setShowForm] = useState(initialInvestigations.length === 0)
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(false)
  const [investigations, setInvestigations] = useState<InvestigationDetails[]>(initialInvestigations || [])
  const [totalCount, setTotalCount] = useState(0)
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [statusFilter, setStatusFilter] = useState('')

  const [selectedInv, setSelectedInv] = useState<InvestigationDetails | null>(null)
  const [showDetails, setShowDetails] = useState(false)

  const [departments, setDepartments] = useState<any[]>([])
  const [sites, setSites] = useState<any[]>([])
  const [loadingDepts, setLoadingDepts] = useState(false)
  const [loadingSites, setLoadingSites] = useState(false)

  const [selectedDept, setSelectedDept] = useState<any | null>(null)
  const [selectedSite, setSelectedSite] = useState<any | null>(null)

  const fetchFilteredInvestigations = async (status?: string, p: number = 0, ps: number = 10) => {
    setFetching(true)

    try {
      const response = await getInvestigations({
        incidentId,
        status: status === 'All' || status === '' ? undefined : status,
        page: p + 1,
        pageSize: ps
      })

      if (response && (response as any).items) {
        const items = (response as any).items as InvestigationDetails[]

        setInvestigations(items)
        setTotalCount((response as any).totalCount || items.length)

        // Sync selectedInv if the drawer is open
        if (selectedInv) {
          const updated = items.find(inv => inv.id === selectedInv.id)

          if (updated) {
            setSelectedInv(updated)
          }
        }
      } else if (Array.isArray(response)) {
        const items = response as InvestigationDetails[]

        setInvestigations(items)
        setTotalCount(items.length)

        if (selectedInv) {
          const updated = items.find(inv => inv.id === selectedInv.id)

          if (updated) {
            setSelectedInv(updated)
          }
        }
      }
    } catch (error) {
      console.error('Failed to fetch filtered investigations', error)
      toast.error(dictionary['shared']?.FilterError || 'Failed to filter investigations')
    } finally {
      setFetching(false)
    }
  }

  const handlePageChange = (_: any, newPage: number) => {
    setPage(newPage)
    fetchFilteredInvestigations(statusFilter, newPage, pageSize)
  }

  const handlePageSizeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newPageSize = parseInt(event.target.value, 10)

    setPageSize(newPageSize)
    setPage(0)
    fetchFilteredInvestigations(statusFilter, 0, newPageSize)
  }

  const fetchDepartments = async () => {
    setLoadingDepts(true)

    try {
      const data = await getDepartments()

      setDepartments(data)
    } catch (error) {
      console.error('Failed to fetch departments', error)
    } finally {
      setLoadingDepts(false)
    }
  }

  const fetchSites = async () => {
    setLoadingSites(true)

    try {
      const data = await getSites()

      setSites(data)
    } catch (error) {
      console.error('Failed to fetch sites', error)
    } finally {
      setLoadingSites(false)
    }
  }

  const handleStatusChange = (_: React.SyntheticEvent, newValue: string) => {
    setFetching(true)
    setStatusFilter(newValue)
    fetchFilteredInvestigations(newValue)
  }

  React.useEffect(() => {
    if (showForm) {
      fetchDepartments()
    }
  }, [showForm])

  React.useEffect(() => {
    if (selectedDept) {
      fetchSites()
    } else {
      setSites([])
      setSelectedSite(null)
    }
  }, [selectedDept])

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors }
  } = useForm<FormData>({
    resolver: valibotResolver(schema),
    defaultValues: {
      title: '',
      titleAr: '',
      location: '',
      locationAr: '',
      startDate: new Date().toISOString().split('T')[0],
      dueDate: '',
      investigator: null,
      teamMembers: []
    }
  })

  React.useEffect(() => {
    if (selectedDept && selectedSite) {
      const locEn = `${selectedDept.name} - ${selectedSite.name}`
      const locAr = `${selectedDept.nameAr} - ${selectedSite.nameAr}`

      setValue('location', locEn)
      setValue('locationAr', locAr)
    } else {
      setValue('location', '')
      setValue('locationAr', '')
    }
  }, [selectedDept, selectedSite, setValue])

  // Helper to map a user object to the API's TeamMemberObject
  const mapUserToTeamMember = (user: any) => ({
    name: user?.fullName || '',
    nameAr: user?.fullNameAr || user?.fullName || '',
    jobTitle: user?.jobTitle || '',
    jobTitleAr: user?.jobTitleAr || user?.jobTitle || '',
    companyName: user?.company || '',
    idNumber: user?.employeeId || user?.id?.toString() || '',
    isEmployee: true,
    employeeId: user?.id?.toString() || '',
    employeeName: user?.fullName || ''
  })

  const onSubmit = async (data: FormData) => {
    setLoading(true)

    try {
      const payload: InvestigationPayload = {
        incidentId,
        title: data.title,
        titleAr: data.titleAr || '',
        location: data.location || '',
        locationAr: data.locationAr || '',
        startDate: data.startDate ? new Date(data.startDate).toISOString() : '',
        dueDate: data.dueDate ? new Date(data.dueDate).toISOString() : '',
        investigatorId: (data.investigator as any)?.id?.toString() || '',
        teamMembers: (data.teamMembers || []).map(mapUserToTeamMember)
      }

      await createInvestigation(payload)
      toast.success(dictionary['shared']?.InvestigationCreatedSuccess || 'Investigation task created successfully')
      reset()
      setSelectedDept(null)
      setSelectedSite(null)
      setShowForm(false)
      setPage(0)
      fetchFilteredInvestigations(statusFilter, 0, pageSize)
      onSuccess?.()
    } catch (error) {
      console.error('Failed to create investigation', error)
      toast.error(dictionary['shared']?.CreateInvestigationError || 'Failed to create investigation task')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box>
      {/* Header Area */}
      <Box
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 4, flexWrap: 'wrap', gap: 2 }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: '8px',
              bgcolor: 'primary.lighter',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'primary.main'
            }}
          >
            <i className='ri-search-eye-line' style={{ fontSize: 24 }} />
          </Box>
          <Box>
            <Typography variant='h6' fontWeight={700}>
              {dictionary['navigation']?.investigations || 'Investigations'}
            </Typography>
            <Typography variant='body2' color='text.disabled'>
              {investigations.length} {dictionary['shared']?.RecordedInvestigations || 'registered investigations'}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {onExport && (
            <Tooltip title={dictionary['shared']?.Export || 'Export'}>
              <IconButton 
                onClick={onExport} 
                disabled={exporting}
                sx={{ 
                  bgcolor: 'action.selected',
                  color: 'primary.main',
                  '&:hover': { bgcolor: 'action.hover' }
                }}
              >
                {exporting ? <CircularProgress size={20} color="inherit" /> : <i className='ri-file-pdf-line' />}
              </IconButton>
            </Tooltip>
          )}

          {hasPermission(PERMISSIONS.INVESTIGATIONS.CREATE) && !showForm && (
            <Button
              variant='contained'
              startIcon={<i className='ri-add-line' />}
              onClick={() => setShowForm(true)}
              sx={{ borderRadius: 1, minWidth: 160 }}
            >
              {dictionary['shared']?.CreateInvestigationTask || 'New Investigation'}
            </Button>
          )}
        </Box>
      </Box>

      {/* Status Filter Tabs */}
      <Box sx={{ mb: 6, borderBottom: 1, borderColor: 'divider' }}>
        <Tabs
          value={statusFilter}
          onChange={handleStatusChange}
          variant='scrollable'
          scrollButtons='auto'
          sx={{
            '& .MuiTab-root': {
              minHeight: 56,
              fontSize: '0.875rem',
              fontWeight: 600,
              textTransform: 'none',
              color: 'text.secondary',
              gap: 2,
              '&.Mui-selected': { color: 'primary.main' }
            }
          }}
        >
          <Tab
            value=''
            label={dictionary['shared']?.All || 'All'}
            icon={<i className='ri-list-unordered' />}
            iconPosition='start'
          />
          <Tab
            value='New'
            label={dictionary['shared']?.New || 'New'}
            icon={<i className='ri-flashlight-line' />}
            iconPosition='start'
          />
          <Tab
            value='InProgress'
            label={(dictionary['shared'] as any)?.InProgress || 'In Progress'}
            icon={<i className='ri-settings-4-line' />}
            iconPosition='start'
          />
          <Tab
            value='Completed'
            label={(dictionary['shared'] as any)?.Completed || 'Completed'}
            icon={<i className='ri-checkbox-circle-line' />}
            iconPosition='start'
          />
        </Tabs>
      </Box>

      {/* History Table */}
      {!fetching && investigations.length > 0 ? (
        <>
          <Box sx={{ overflowX: 'auto', borderRadius: '6px', border: '1px solid', borderColor: 'divider' }}>
            <Table size='medium'>
              <TableHead sx={{ bgcolor: 'action.hover' }}>
                <TableRow>
                  <TableCell
                    sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '1px' }}
                  >
                    {dictionary['shared']?.TaskNumber || 'Task #'}
                  </TableCell>
                  <TableCell
                    sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '1px' }}
                  >
                    {dictionary['shared']?.Title || 'Title'}
                  </TableCell>
                  <TableCell
                    sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '1px' }}
                  >
                    {dictionary['shared']?.Location || 'Location'}
                  </TableCell>
                  <TableCell
                    sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '1px' }}
                  >
                    {dictionary['shared']?.Investigator || 'Investigator'}
                  </TableCell>
                  <TableCell
                    sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '1px' }}
                  >
                    {dictionary['shared']?.Stage || 'Stage'}
                  </TableCell>
                  <TableCell
                    sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '1px' }}
                  >
                    {dictionary['shared']?.DueDate || 'Due Date'}
                  </TableCell>
                  <TableCell
                    sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '1px' }}
                  >
                    {dictionary['shared']?.Status || 'Status'}
                  </TableCell>
                  <TableCell
                    sx={{ fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '1px' }}
                  >
                    {dictionary['shared']?.Actions || 'Actions'}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {investigations.map((inv, index) => (
                  <TableRow key={index} hover>
                    <TableCell>
                      <Typography
                        variant='body2'
                        sx={{ fontWeight: 700, fontFamily: 'monospace', color: 'primary.main' }}
                      >
                        {inv.taskNumber}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>
                      {locale === 'ar' ? inv.titleAr || inv.title : inv.title}
                    </TableCell>
                    <TableCell>
                      <Typography variant='body2'>
                        {locale === 'ar' ? inv.locationAr || inv.location || '-' : inv.location || '-'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant='body2' fontWeight={500}>
                        {inv.investigatorName || (
                          <Typography variant='caption' color='text.disabled'>
                            {dictionary['shared']?.Unassigned || 'Unassigned'}
                          </Typography>
                        )}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant='body2' sx={{ fontStyle: 'italic', color: 'text.secondary' }}>
                        {inv.stageName || '-'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant='body2'>
                        {inv.dueDate ? new Date(inv.dueDate).toLocaleDateString() : '-'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Chip
                          label={`${inv.statusColor} ${inv.statusName}`}
                          size='small'
                          sx={{
                            fontWeight: 700,
                            fontSize: '0.75rem',
                            bgcolor: 'var(--mui-palette-action-selected)',
                            borderRadius: '4px',
                            border: 'none'
                          }}
                        />
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Button
                        size='small'
                        variant='outlined'
                        startIcon={<i className='ri-file-list-3-line' />}
                        onClick={() => {
                          setSelectedInv(inv)
                          setShowDetails(true)
                        }}
                        sx={{
                          textTransform: 'none',
                          fontWeight: 600,
                          borderRadius: '8px',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        {dictionary['shared']?.ViewDetails || 'View Details'}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
          <TablePagination
            component='div'
            count={totalCount}
            page={page}
            onPageChange={handlePageChange}
            rowsPerPage={pageSize}
            onRowsPerPageChange={handlePageSizeChange}
            rowsPerPageOptions={[5, 10, 25]}
            labelRowsPerPage={dictionary['shared']?.RowsPerPage || 'Rows per page'}
          />
        </>
      ) : (
        !fetching &&
        !showForm && (
          <Box sx={{ py: 10, textAlign: 'center', bgcolor: 'action.hover', borderRadius: '8px' }}>
            <i className='ri-survey-line' style={{ fontSize: 40, color: 'var(--mui-palette-text-disabled)' }} />
            <Typography variant='body1' color='text.secondary' sx={{ mt: 2 }}>
              {dictionary['shared']?.NoInvestigationsRecorded || 'No investigations recorded for this incident.'}
            </Typography>
          </Box>
        )
      )}

      {/* Loading Overlay */}
      {fetching && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
          <CircularProgress size={32} />
        </Box>
      )}
      <Dialog
        open={showForm}
        onClose={() => setShowForm(false)}
        maxWidth='md'
        fullWidth
        scroll='body'
        PaperProps={{ sx: { borderRadius: 0 } }}
      >
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <i className='ri-file-search-line' style={{ fontSize: '24px', color: 'var(--mui-palette-primary-main)' }} />
            <Typography variant='h6' sx={{ fontWeight: 700 }} component='div'>
              {dictionary['shared']?.CreateInvestigationTask || 'Create New Investigation Task'}
            </Typography>
          </Box>
          <IconButton onClick={() => setShowForm(false)} size='small' color='secondary'>
            <i className='ri-close-line' />
          </IconButton>
        </DialogTitle>

        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent sx={{ px: 5, py: 4 }}>
            <Grid container spacing={4}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name='title'
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label={dictionary['shared']?.TitleEn || 'Investigation Title (EN)'}
                      variant='filled'
                      error={Boolean(errors.title)}
                      helperText={errors.title?.message}
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name='titleAr'
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label={dictionary['shared']?.TitleAr || 'العنوان (بالعربية)'}
                      variant='filled'
                      error={Boolean(errors.titleAr)}
                      helperText={errors.titleAr?.message}
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Autocomplete
                  options={departments}
                  loading={loadingDepts}
                  getOptionLabel={option => (locale === 'ar' ? option.nameAr : option.name)}
                  value={selectedDept}
                  onChange={(_, newValue) => {
                    setSelectedDept(newValue)
                    setSelectedSite(null)
                  }}
                  renderInput={params => (
                    <TextField
                      {...params}
                      fullWidth
                      label={dictionary['shared']?.Department || 'Department'}
                      variant='filled'
                      InputProps={{
                        ...params.InputProps,
                        endAdornment: (
                          <React.Fragment>
                            {loadingDepts ? <CircularProgress color='inherit' size={20} /> : null}
                            {params.InputProps.endAdornment}
                          </React.Fragment>
                        )
                      }}
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Autocomplete
                  options={sites}
                  loading={loadingSites}
                  disabled={!selectedDept}
                  getOptionLabel={option => (locale === 'ar' ? option.nameAr : option.name)}
                  value={selectedSite}
                  onChange={(_, newValue) => setSelectedSite(newValue)}
                  renderInput={params => (
                    <TextField
                      {...params}
                      fullWidth
                      label={dictionary['shared']?.Site || 'Site'}
                      variant='filled'
                      placeholder={!selectedDept ? (dictionary['shared']?.SelectDepartmentFirst || 'Please select a department first') : ''}
                      InputProps={{
                        ...params.InputProps,
                        endAdornment: (
                          <React.Fragment>
                            {loadingSites ? <CircularProgress color='inherit' size={20} /> : null}
                            {params.InputProps.endAdornment}
                          </React.Fragment>
                        )
                      }}
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name='startDate'
                  control={control}
                  render={({ field }) => {
                    const parsedDate = field.value ? new Date(field.value) : null
                    const isValid = parsedDate instanceof Date && !isNaN(parsedDate.getTime())

                    return (
                      <AppReactDatepicker
                        selected={isValid ? parsedDate : null}
                        onChange={(date: Date | null) => {
                          if (date && !isNaN(date.getTime())) {
                            field.onChange(date.toISOString().split('T')[0])
                          } else {
                            field.onChange('')
                          }
                        }}
                        customInput={
                          <TextField
                            fullWidth
                            label={dictionary['shared']?.StartDate || 'Start Date'}
                            variant='filled'
                            error={Boolean(errors.startDate)}
                            helperText={errors.startDate?.message}
                            InputProps={{
                              endAdornment: (
                                <InputAdornment position='end'>
                                  <i className='ri-calendar-line' />
                                </InputAdornment>
                              )
                            }}
                          />
                        }
                      />
                    )
                  }}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name='dueDate'
                  control={control}
                  render={({ field }) => {
                    const parsedDate = field.value ? new Date(field.value) : null
                    const isValid = parsedDate instanceof Date && !isNaN(parsedDate.getTime())

                    return (
                      <AppReactDatepicker
                        selected={isValid ? parsedDate : null}
                        onChange={(date: Date | null) => {
                          if (date && !isNaN(date.getTime())) {
                            field.onChange(date.toISOString().split('T')[0])
                          } else {
                            field.onChange('')
                          }
                        }}
                        customInput={
                          <TextField
                            fullWidth
                            label={dictionary['shared']?.DueDate || 'Due Date'}
                            variant='filled'
                            error={Boolean(errors.dueDate)}
                            helperText={errors.dueDate?.message}
                            InputProps={{
                              endAdornment: (
                                <InputAdornment position='end'>
                                  <i className='ri-calendar-line' />
                                </InputAdornment>
                              )
                            }}
                          />
                        }
                      />
                    )
                  }}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name='investigator'
                  control={control}
                  render={({ field }) => (
                    <UserAutocomplete
                      label={dictionary['shared']?.Investigator || 'Lead Investigator'}
                      value={field.value}
                      onChange={field.onChange}
                      error={Boolean(errors.investigator)}
                      helperText={errors.investigator?.message as string | undefined}
                    />
                  )}
                />
              </Grid>

              <Grid size={{ xs: 12, sm: 6 }}>
                <Controller
                  name='teamMembers'
                  control={control}
                  render={({ field }) => (
                    <UserAutocomplete
                      multiple
                      label={dictionary['shared']?.TeamMembers || 'Team Members'}
                      value={field.value}
                      onChange={field.onChange}
                      error={Boolean(errors.teamMembers)}
                      helperText={errors.teamMembers?.message as string | undefined}
                    />
                  )}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ padding: '17px 32px !important', bgcolor: 'action.hover' }}>
            <Button color='secondary' onClick={() => setShowForm(false)} disabled={loading}>
              {dictionary['shared']?.Cancel || 'Cancel'}
            </Button>
            <Button type='submit' variant='contained' disabled={loading} sx={{ minWidth: 120, fontWeight: 700 }}>
              {loading ? <CircularProgress size={20} color='inherit' /> : dictionary['shared']?.Save || 'Create Task'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <InvestigationDetailsDrawer
        open={showDetails}
        onClose={() => setShowDetails(false)}
        investigation={selectedInv}
        locale={locale}
        onSuccess={() => fetchFilteredInvestigations(statusFilter, page, pageSize)}
      />
    </Box>
  )
}

export default InvestigationsSection
