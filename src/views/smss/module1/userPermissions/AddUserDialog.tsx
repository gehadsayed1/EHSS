'use client'

import { useState } from 'react'

import { useParams } from 'next/navigation'

import {
  Dialog,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Autocomplete,
  Grid,
  Box,
  Typography,
  CircularProgress,
  IconButton,
  Divider,
  FormControlLabel,
  Switch,
  MenuItem,
  Alert,
  InputAdornment
} from '@mui/material'

import { Controller, useForm } from 'react-hook-form'
import { valibotResolver } from '@hookform/resolvers/valibot'
import * as v from 'valibot'
import { toast } from 'react-toastify'

import { useDictionary } from '@/contexts/DictionaryContext'
import { adminCreateUser } from '@/services/userService'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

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

const SectionHeader = ({ icon, title, subtitle }: { icon: string; title: string; subtitle?: string }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
    <Box
      sx={{
        width: 36,
        height: 36,
        borderRadius: '10px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'primary.lighter',
        color: 'primary.main'
      }}
    >
      <i className={icon} style={{ fontSize: 18 }} />
    </Box>
    <Box>
      <Typography variant='subtitle1' fontWeight={600}>
        {title}
      </Typography>
      {subtitle && (
        <Typography variant='caption' color='text.secondary'>
          {subtitle}
        </Typography>
      )}
    </Box>
  </Box>
)

interface AddUserDialogProps {
  open: boolean
  setOpen: (open: boolean) => void
  options: {
    departments: any[]
    sites: any[]
    roles: any[]
    employeesIds: any[]
  }
  refetch: () => void
}

const createUserSchema = v.object({
  fullName: v.pipe(v.string(), v.minLength(1, 'Full name is required')),
  fullNameAr: v.pipe(v.string()),
  email: v.pipe(v.string(), v.minLength(1, 'Email is required'), v.email('Invalid email format')),
  password: v.pipe(v.string(), v.minLength(8, 'Password must be at least 8 characters')),
  departmentId: v.pipe(v.string()),
  siteId: v.pipe(v.string()),
  jobTitle: v.pipe(v.string()),
  jobTitleAr: v.pipe(v.string()),
  employeeId: v.pipe(v.string()),
  gender: v.pipe(v.string()),
  phoneNumber: v.pipe(v.string()),
  roles: v.array(v.string()),
  isActive: v.boolean()
})

type FormValues = v.InferOutput<typeof createUserSchema>

const AddUserDialog = ({ open, setOpen, options, refetch }: AddUserDialogProps) => {
  const params = useParams()
  const locale = params.lang as string
  const dictionary = useDictionary()
  const t = dictionary.userSettings
  const shared = dictionary.shared

  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isPasswordShown, setIsPasswordShown] = useState(false)

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<FormValues>({
    resolver: valibotResolver(createUserSchema),
    defaultValues: {
      fullName: '',
      fullNameAr: '',
      email: '',
      password: '',
      departmentId: '',
      siteId: '',
      jobTitle: '',
      jobTitleAr: '',
      employeeId: '',
      gender: '0',
      phoneNumber: '',
      roles: [],
      isActive: true
    }
  })

  const handleClose = () => {
    if (!isSubmitting) {
      setOpen(false)
      reset()
      setSubmitError(null)
    }
  }

  const onSubmit = async (data: FormValues) => {
    setSubmitError(null)

    try {
      const payload = {
        ...data,
        gender: data.gender ? parseInt(data.gender) : null,
        departmentId: data.departmentId || null,
        siteId: data.siteId || null,
        employeeId: data.employeeId || null,
        jobTitle: data.jobTitle || null,
        jobTitleAr: data.jobTitleAr || null,
        phoneNumber: data.phoneNumber || null,
        fullNameAr: data.fullNameAr || null,
        roles: data.roles.length > 0 ? data.roles : null
      }

      await adminCreateUser(payload)

      toast.success(shared.messages?.success || 'User created successfully')
      refetch?.()
      handleClose()
    } catch (error: any) {
      const message = error?.response?.data?.message || error?.message || 'Failed to create user'

      setSubmitError(message)
      toast.error(shared.messages?.error || message)
    }
  }

  return (
    <Dialog
      fullWidth
      open={open}
      onClose={handleClose}
      maxWidth='md'
      scroll='body'
      PaperProps={{
        sx: { borderRadius: '16px', overflow: 'hidden', bgcolor: 'background.paper' }
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 2,
          p: 4,
          pb: 2,
          borderBottom: '1px solid',
          borderColor: 'divider'
        }}
      >
        <Box
          sx={{
            width: 50,
            height: 50,
            borderRadius: '14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, var(--mui-palette-primary-light), var(--mui-palette-primary-dark))'
          }}
        >
          <i className='ri-user-add-line' style={{ fontSize: 24, color: 'white' }} />
        </Box>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant='h5' fontWeight={700}>
            {dictionary.shared.addUser || 'Add User'}
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            {t.createUserSubtitle || 'Create a new system user account'}
          </Typography>
        </Box>
        <IconButton onClick={handleClose} sx={{ position: 'absolute', right: 16, top: 16, color: 'text.secondary' }}>
          <i className='ri-close-line' />
        </IconButton>
      </Box>

      <DialogContent sx={{ p: 0 }}>
        <Box sx={{ p: 4 }}>
          {submitError && (
            <Alert severity='error' sx={{ mb: 3, borderRadius: '10px' }}>
              {submitError}
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)} autoComplete='off'>
            {/* Section 1: Account Details */}
            <Box sx={{ mb: 4 }}>
              <SectionHeader
                icon='ri-user-settings-line'
                title={t.accountDetails || 'Account Details'}
                subtitle={t.accountDetailsSubtitle || 'Basic login information'}
              />
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name='fullName'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label={t.fullNameEn || 'Full Name (English)'}
                        placeholder='John Doe'
                        error={!!errors.fullName}
                        helperText={errors.fullName?.message}
                        sx={fieldSx}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name='fullNameAr'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label={t.fullNameAr || 'Full Name (Arabic)'}
                        placeholder='جون دو'
                        error={!!errors.fullNameAr}
                        helperText={errors.fullNameAr?.message}
                        sx={fieldSx}
                        inputProps={{ dir: 'rtl' }}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name='email'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        type='email'
                        label={t.email || 'Email'}
                        placeholder='user@example.com'
                        error={!!errors.email}
                        helperText={errors.email?.message}
                        sx={fieldSx}
                        autoComplete='off'
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name='password'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label={t.passwordLabel || 'Password'}
                        placeholder='••••••••'
                        type={isPasswordShown ? 'text' : 'password'}
                        error={!!errors.password}
                        helperText={errors.password?.message}
                        sx={fieldSx}
                        autoComplete='new-password'
                        slotProps={{
                          input: {
                            endAdornment: (
                              <InputAdornment position='end'>
                                <IconButton
                                  size='small'
                                  edge='end'
                                  onClick={() => setIsPasswordShown(s => !s)}
                                  onMouseDown={e => e.preventDefault()}
                                >
                                  <i className={isPasswordShown ? 'ri-eye-off-line' : 'ri-eye-line'} />
                                </IconButton>
                              </InputAdornment>
                            )
                          }
                        }}
                      />
                    )}
                  />
                </Grid>
              </Grid>
            </Box>

            <Divider sx={{ mb: 4 }} />

            {/* Section 2: Assignment */}
            <Box sx={{ mb: 4 }}>
              <SectionHeader
                icon='ri-briefcase-line'
                title={t.assignmentTitle || 'Assignment'}
                subtitle={t.assignmentSubtitle || 'Department, site and job details'}
              />
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name='departmentId'
                    control={control}
                    render={({ field: { onChange, value } }) => (
                      <Autocomplete
                        options={options.departments || []}
                        getOptionLabel={opt => (locale === 'ar' ? opt.nameAr || '' : opt.name || '')}
                        isOptionEqualToValue={(opt, val) => opt.id === val}
                        value={options.departments.find((opt: any) => opt.id === value) || null}
                        onChange={(_, newVal) => onChange(newVal ? newVal.id : '')}
                        renderInput={params => (
                          <TextField {...params} label={t.department || 'Department'} sx={fieldSx} />
                        )}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name='siteId'
                    control={control}
                    render={({ field: { onChange, value } }) => (
                      <Autocomplete
                        options={options.sites || []}
                        getOptionLabel={opt => (locale === 'ar' ? opt.nameAr || '' : opt.name || '')}
                        isOptionEqualToValue={(opt, val) => opt.id === val}
                        value={options.sites.find((opt: any) => opt.id === value) || null}
                        onChange={(_, newVal) => onChange(newVal ? newVal.id : '')}
                        renderInput={params => (
                          <TextField {...params} label={t.site || 'Site'} sx={fieldSx} />
                        )}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name='jobTitle'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label={t.jobTitleEn || 'Job Title (English)'}
                        placeholder='Safety Officer'
                        error={!!errors.jobTitle}
                        helperText={errors.jobTitle?.message}
                        sx={fieldSx}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name='jobTitleAr'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label={t.jobTitleAr || 'Job Title (Arabic)'}
                        placeholder='مسؤول سلامة'
                        error={!!errors.jobTitleAr}
                        helperText={errors.jobTitleAr?.message}
                        sx={fieldSx}
                        inputProps={{ dir: 'rtl' }}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name='employeeId'
                    control={control}
                    render={({ field: { onChange, value } }) => (
                      <Autocomplete
                        options={options.employeesIds || []}
                        getOptionLabel={opt =>
                          locale === 'ar'
                            ? `${opt.fullNameAr || ''} - ${opt.employeeNumber || ''}`
                            : `${opt.fullName || ''} - ${opt.employeeNumber || ''}`
                        }
                        isOptionEqualToValue={(opt, val) => opt.id === val}
                        value={options.employeesIds.find((opt: any) => opt.id === value) || null}
                        onChange={(_, newVal) => onChange(newVal ? newVal.id : '')}
                        renderInput={params => (
                          <TextField {...params} label={t.employeeId || 'Employee'} sx={fieldSx} />
                        )}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name='gender'
                    control={control}
                    render={({ field }) => (
                      <TextField {...field} fullWidth select label={t.gender || 'Gender'} sx={fieldSx}>
                        <MenuItem value='0'>{t.male || 'Male'}</MenuItem>
                        <MenuItem value='1'>{t.female || 'Female'}</MenuItem>
                      </TextField>
                    )}
                  />
                </Grid>
              </Grid>
            </Box>

            <Divider sx={{ mb: 4 }} />

            {/* Section 3: Roles & Status */}
            <Box sx={{ mb: 4 }}>
              <SectionHeader
                icon='ri-shield-keyhole-line'
                title={t.rolesTitle || 'Roles & Status'}
                subtitle={t.rolesSubtitle || 'Assign roles and set account status'}
              />
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name='roles'
                    control={control}
                    render={({ field, fieldState }) => (
                      <Autocomplete
                        fullWidth
                        multiple
                        options={options.roles || []}
                        getOptionLabel={option => (typeof option === 'string' ? option : option.name || '')}
                        value={options.roles.filter((r: any) => field.value?.includes(r.name)) || []}
                        onChange={(_, newValue) => {
                          const roleNames = newValue.map((r: any) => (typeof r === 'string' ? r : r.name))

                          field.onChange(roleNames)
                        }}
                        renderOption={(props, option: any) => (
                          <li {...props} key={option.id || option.name}>
                            {option.name}
                          </li>
                        )}
                        renderInput={params => (
                          <TextField
                            {...params}
                            label={t.roles || 'Roles'}
                            error={!!fieldState.error}
                            helperText={fieldState.error?.message}
                            sx={fieldSx}
                          />
                        )}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name='phoneNumber'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label={t.phoneNumber || 'Phone Number'}
                        placeholder='+1234567890'
                        error={!!errors.phoneNumber}
                        helperText={errors.phoneNumber?.message}
                        sx={fieldSx}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Controller
                    name='isActive'
                    control={control}
                    render={({ field: { onChange, value } }) => (
                      <FormControlLabel
                        control={<Switch checked={value} onChange={e => onChange(e.target.checked)} />}
                        label={value ? (t.activeStatus || 'Active') : (t.inactiveStatus || 'Inactive')}
                      />
                    )}
                  />
                </Grid>
              </Grid>
            </Box>

            <Divider sx={{ mb: 3 }} />

            {/* Actions */}
            <DialogActions sx={{ px: 0, pb: 0, justifyContent: 'space-between' }}>
              <Button variant='outlined' color='secondary' onClick={handleClose} disabled={isSubmitting}>
                {t.cancel || 'Cancel'}
              </Button>
              <PermissionGate permission={PERMISSIONS.USERS.CREATE}>
                <Button
                  variant='contained'
                  type='submit'
                  disabled={isSubmitting}
                  startIcon={
                    isSubmitting ? (
                      <CircularProgress size={16} color='inherit' />
                    ) : (
                      <i className='ri-user-add-line' />
                    )
                  }
                >
                  {isSubmitting ? (t.creating || 'Creating...') : (shared.addUser || 'Add User')}
                </Button>
              </PermissionGate>
            </DialogActions>
          </form>
        </Box>
      </DialogContent>
    </Dialog>
  )
}

export default AddUserDialog
