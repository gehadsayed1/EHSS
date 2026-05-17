'use client'

import { useState, useEffect, useMemo } from 'react'

import { useParams } from 'next/navigation'

import {
  Autocomplete,
  TextField,
  CircularProgress,
  Box,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  Chip
} from '@mui/material'
import { useForm } from 'react-hook-form'

import BilingualField from '@/components/form/BilingualField'
import { getUsersPaged, createUser } from '@/services/userService'
import { useDictionary } from '@/contexts/DictionaryContext'

type RegisterUserFormValues = {
  email: string
  fullName: string
  fullNameAr: string
  jobTitle: string
  jobTitleAr: string
  employeeId: string
}

const REGISTER_DEFAULTS: RegisterUserFormValues = {
  email: '',
  fullName: '',
  fullNameAr: '',
  jobTitle: '',
  jobTitleAr: '',
  employeeId: ''
}

const registerFieldSx = {
  '& .MuiFilledInput-root': { borderRadius: '12px' }
}

type UserOption = {
  id: string
  fullName?: string
  fullNameAr?: string
  email?: string
  employeeId?: string
}

const dedupeUsersById = (users: UserOption[]) => {
  const seen = new Set<string>()

  return users.filter(user => {
    if (!user?.id || seen.has(user.id)) return false
    seen.add(user.id)

    return true
  })
}

const formatUserLabel = (user: UserOption, isAr: boolean) => {
  const name = (isAr ? user.fullNameAr || user.fullName : user.fullName || user.fullNameAr) || ''
  const suffix = user.email || user.employeeId

  return suffix ? `${name} (${suffix})` : name
}

interface UserAutocompleteProps {
  label: string
  value: any // string (id) or string[] (ids)
  onChange: (value: any) => void
  multiple?: boolean
  error?: boolean
  helperText?: string
  sx?: any
  hideAddButton?: boolean
}

const UserAutocomplete = ({
  label,
  value,
  onChange,
  multiple = false,
  error,
  helperText,
  sx,
  hideAddButton = false
}: UserAutocompleteProps) => {
  const { lang } = useParams()
  const langValue = (Array.isArray(lang) ? lang[0] : lang) || 'en'
  const isAr = langValue === 'ar'
  const dictionary = useDictionary()
  const shared = (dictionary['shared'] as unknown as Record<string, string>) || {}
  const [open, setOpen] = useState(false)
  const [options, setOptions] = useState<UserOption[]>([])
  const uniqueOptions = useMemo(() => dedupeUsersById(options), [options])
  const [loading, setLoading] = useState(false)
  const [registerOpen, setRegisterOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  const {
    control: registerControl,
    register: registerField,
    handleSubmit: handleRegisterSubmit,
    reset: resetRegisterForm,
    formState: { errors: registerErrors }
  } = useForm<RegisterUserFormValues>({
    defaultValues: REGISTER_DEFAULTS
  })

  useEffect(() => {
    if (registerOpen) resetRegisterForm(REGISTER_DEFAULTS)
  }, [registerOpen, resetRegisterForm])

  useEffect(() => {
    let active = true

    // Fetch if opened, OR if there's an initial value that needs resolving
    const hasInitialValue = multiple ? Array.isArray(value) && value.length > 0 : !!value

    if (!open && !hasInitialValue) {
      return undefined
    }

    ;

(async () => {
      setLoading(true)

      try {
        const response = await getUsersPaged({ pageSize: 100 })

        if (active) {
          setOptions(
            dedupeUsersById(
              (response.items || []).map((u: any) => ({
                ...u,
                id: String(u.id)
              }))
            )
          )
        }
      } catch (err) {
        console.error('Failed to fetch users', err)
      } finally {
        setLoading(false)
      }
    })()

    return () => {
      active = false
    }
  }, [open])

  const onRegisterSubmit = async (data: RegisterUserFormValues) => {
    setSaving(true)

    try {
      const created = await createUser({
        ...data,
        fullName: data.fullName.trim(),
        fullNameAr: data.fullNameAr.trim(),
        jobTitle: data.jobTitle.trim(),
        jobTitleAr: data.jobTitleAr.trim(),
        roles: ['Employee'],
        password: 'Update@123',
        isActive: true,
        gender: 0
      })

      const response = await getUsersPaged({ pageSize: 100 })

      const items = dedupeUsersById(
        (response.items || []).map((u: any) => ({
          ...u,
          id: String(u.id)
        }))
      )

      setOptions(items)

      const createdId = created?.id || created?.data?.id
      const createdIdStr = createdId !== undefined && createdId !== null ? String(createdId) : undefined
      const createdUser = createdIdStr ? items.find((u: { id: string }) => u.id === createdIdStr) : items.at(-1)

      if (createdUser) {
        if (multiple) {
          const current = Array.isArray(value) ? value : []
          const ids = current.map(v => (typeof v === 'string' ? v : v?.id)).filter(Boolean)

          if (!ids.includes(createdUser.id)) {
            onChange([...current, createdUser])
          }
        } else {
          onChange(createdUser)
        }
      }

      setRegisterOpen(false)
      resetRegisterForm(REGISTER_DEFAULTS)
    } catch (err) {
      console.error('Failed to create user', err)
    } finally {
      setSaving(false)
    }
  }

  const getOptionByValue = (id: string) => uniqueOptions.find(opt => opt.id === id) || null

  const resolveSelectedValue = () => {
    if (multiple) {
      if (!Array.isArray(value)) return []

      return value
        .map(v => {
          if (typeof v === 'string') return getOptionByValue(v)

          if (v && typeof v === 'object' && 'id' in v) {
            return uniqueOptions.find(opt => opt.id === v.id) || (v as UserOption)
          }

          return null
        })
        .filter(Boolean) as UserOption[]
    }

    if (typeof value === 'string') return getOptionByValue(value)

    if (value && typeof value === 'object' && 'id' in value) {
      return uniqueOptions.find(opt => opt.id === value.id) || (value as UserOption)
    }

    return null
  }

  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, ...sx }}>
        <Autocomplete
          fullWidth
          multiple={multiple}
          open={open}
          onOpen={() => setOpen(true)}
          onClose={() => setOpen(false)}
          options={uniqueOptions}
          loading={loading}
          value={resolveSelectedValue()}
          getOptionLabel={option => formatUserLabel(option, isAr)}
          isOptionEqualToValue={(option, val) => option.id === val.id}
          onChange={(_, newValue) => {
            onChange(newValue)
          }}
          renderOption={(props, option) => {
            const { key: _muiKey, ...optionProps } = props

            return (
              <li {...optionProps} key={option.id}>
                {formatUserLabel(option, isAr)}
              </li>
            )
          }}
          renderTags={(tagValue, getTagProps) =>
            tagValue.map((option, index) => {
              const { key: tagKey, ...tagProps } = getTagProps({ index })

              return (
                <Chip
                  {...tagProps}
                  key={option.id || tagKey}
                  label={formatUserLabel(option, isAr)}
                  size='small'
                  color='primary'
                  variant='tonal'
                />
              )
            })
          }
          renderInput={params => (
            <TextField
              {...params}
              label={label}
              variant='filled'
              error={error}
              helperText={helperText}
              InputProps={{
                ...params.InputProps,
                endAdornment: (
                  <>
                    {loading ? <CircularProgress color='inherit' size={20} /> : null}
                    {params.InputProps.endAdornment}
                  </>
                )
              }}
            />
          )}
        />
        {!hideAddButton && (
          <Tooltip title={shared.AddNewEmployee || 'Add New Employee / إضافة موظف جديد'}>
            <IconButton
              color='primary'
              onClick={() => setRegisterOpen(true)}
              sx={{
                bgcolor: 'primary.lighter',
                border: '1px solid',
                borderColor: 'primary.main',
                '&:hover': { bgcolor: 'primary.light' },
                mt: 8,
                borderRadius: '8px',
                width: 44,
                height: 44
              }}
            >
              <i className='ri-user-add-line' />
            </IconButton>
          </Tooltip>
        )}
      </Box>

      {/* Registration Dialog (Reused from UserPicker pattern) */}
      <Dialog open={registerOpen} onClose={() => !saving && setRegisterOpen(false)} fullWidth maxWidth='sm'>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <i className='ri-user-add-line' style={{ color: 'var(--mui-palette-primary-main)' }} />
          {shared.RegisterNewEmployee || 'Register New Employee'}
        </DialogTitle>
        <DialogContent>
          <Box component='form' onSubmit={handleRegisterSubmit(onRegisterSubmit)} sx={{ pt: 2 }}>
            <Grid container spacing={3}>
              <Grid size={{ xs: 12 }}>
                <BilingualField
                  label={shared.FullName || (isAr ? 'الاسم بالكامل' : 'Full name')}
                  enName='fullName'
                  arName='fullNameAr'
                  control={registerControl}
                  enError={registerErrors.fullName?.message}
                  arError={registerErrors.fullNameAr?.message}
                  enRules={{ required: isAr ? 'الاسم الإنجليزي مطلوب' : 'English name is required' }}
                  arRules={{ required: isAr ? 'الاسم العربي مطلوب' : 'Arabic name is required' }}
                  defaultLang={isAr ? 'ar' : 'en'}
                  variant='filled'
                  fieldSx={registerFieldSx}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  label={shared.Email || (isAr ? 'البريد الإلكتروني' : 'Email')}
                  variant='filled'
                  type='email'
                  {...registerField('email', {
                    required: isAr ? 'البريد الإلكتروني مطلوب' : 'Email is required'
                  })}
                  error={!!registerErrors.email}
                  helperText={registerErrors.email?.message}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <BilingualField
                  label={shared.JobTitle || (isAr ? 'المسمى الوظيفي' : 'Job title')}
                  enName='jobTitle'
                  arName='jobTitleAr'
                  control={registerControl}
                  enError={registerErrors.jobTitle?.message}
                  arError={registerErrors.jobTitleAr?.message}
                  defaultLang={isAr ? 'ar' : 'en'}
                  variant='filled'
                  fieldSx={registerFieldSx}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  label={shared.EmployeeID || (isAr ? 'الرقم الوظيفي' : 'Employee ID')}
                  variant='filled'
                  {...registerField('employeeId')}
                />
              </Grid>
            </Grid>
            <DialogActions sx={{ px: 0, pb: 0, pt: 3 }}>
              <Button variant='outlined' color='secondary' type='button' onClick={() => setRegisterOpen(false)}>
                {shared.Cancel || (isAr ? 'إلغاء' : 'Cancel')}
              </Button>
              <Button variant='contained' type='submit' disabled={saving}>
                {saving ? (
                  <CircularProgress size={20} color='inherit' />
                ) : (
                  shared.Register || (isAr ? 'تسجيل' : 'Register')
                )}
              </Button>
            </DialogActions>
          </Box>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default UserAutocomplete
