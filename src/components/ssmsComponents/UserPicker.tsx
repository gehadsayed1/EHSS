'use client'

import { useState, useEffect } from 'react'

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
  MenuItem
} from '@mui/material'

import { toast } from 'react-hot-toast'

import { getUsersPaged, createUser } from '@/services/userService'
import { getDepartments } from '@/services/departmentService'

interface UserPickerProps {
  label: string
  value: string
  onChange: (value: string, jobTitle?: string, id?: string, nameAr?: string, jobTitleAr?: string) => void
  error?: boolean
  helperText?: string
  locale?: string
  disabled?: boolean
}

const UserPicker = ({ label, value, onChange, error, helperText, locale, disabled = false }: UserPickerProps) => {
  const [open, setOpen] = useState(false)
  const [options, setOptions] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [registerOpen, setRegisterOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  // Registration Form State
  const [newUser, setNewUser] = useState({
    email: '',
    fullName: '',
    fullNameAr: '',
    jobTitle: '',
    jobTitleAr: '',
    employeeId: '',
    departmentId: '',
    gender: '0',
    roles: ['Employee']
  })

  const [departments, setDepartments] = useState<any[]>([])

  useEffect(() => {
    if (registerOpen) {
      getDepartments().then(setDepartments).catch(console.error)
    }
  }, [registerOpen])

  useEffect(() => {
    let active = true

    if (!open) {
      return undefined
    }

    ;

(async () => {
      setLoading(true)

      try {
        const response = await getUsersPaged({ pageSize: 50 })

        if (active) {
          setOptions(response.items || [])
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

  const handleRegisterSave = async () => {
    setSaving(true)

    try {
      const payload = {
        ...newUser,
        password: 'Update@123',
        isActive: true
      }

      const createdUser = await createUser(payload)

      // Try to get the id from the API response directly
      let userId = createdUser?.id || createdUser?.userId || ''

      // If the API didn't return an id, search for the user by email to get their id
      if (!userId && newUser.email) {
        try {
          const result = await getUsersPaged({ searchTerm: newUser.email, pageSize: 5 })
          const found = result.items?.find((u: any) => u.email === newUser.email)

          if (found) {
            userId = found.id || ''
          }
        } catch {
          // fallback: no id
        }
      }

      onChange(newUser.fullName, newUser.jobTitle, userId, newUser.fullNameAr, newUser.jobTitleAr)
      toast.success(locale === 'ar' ? 'تم تسجيل الموظف بنجاح' : 'Employee registered successfully')
      setRegisterOpen(false)
      setNewUser({
        email: '',
        fullName: '',
        fullNameAr: '',
        jobTitle: '',
        jobTitleAr: '',
        employeeId: '',
        departmentId: '',
        gender: '0',
        roles: ['Employee']
      })
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        (locale === 'ar' ? 'حدث خطأ أثناء التسجيل' : 'Registration failed')

      toast.error(msg)
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Autocomplete
          fullWidth
          disabled={disabled}
          open={open}
          onOpen={() => setOpen(true)}
          onClose={() => setOpen(false)}
          getOptionKey={option => (typeof option === 'string' ? option : option.id)}
          isOptionEqualToValue={(option, val) =>
            option.fullName === val || option.fullNameAr === val
          }
          getOptionLabel={option => {
            if (typeof option === 'string') return option
            if (locale === 'ar') return option.fullNameAr || option.fullName
            return option.fullName || option.fullNameAr
          }}
          options={options}
          loading={loading}
          value={value || ''}
          onChange={(_, newValue) => {
            if (typeof newValue === 'object' && newValue !== null) {
              onChange(newValue.fullName, newValue.jobTitle, newValue.id, newValue.fullNameAr, newValue.jobTitleAr)
            } else if (typeof newValue === 'string') {
              onChange(newValue)
            }
          }}
          onInputChange={(_, newInputValue) => {
            if (!options.find(o => o.fullName === newInputValue || o.fullNameAr === newInputValue)) {
              onChange(newInputValue)
            }
          }}
          freeSolo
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
        <Tooltip title={locale === 'ar' ? 'إضافة موظف جديد' : 'Add New Employee'}>
          <span>
            <IconButton
              color='primary'
              onClick={() => setRegisterOpen(true)}
              disabled={disabled}
              sx={{
                bgcolor: 'primary.lighter',
                border: '1px solid',
                borderColor: 'primary.main',
                '&:hover': { bgcolor: 'primary.light' },
                mt: 4,
                borderRadius: '8px',
                width: 44,
                height: 44,
                ...(disabled && { opacity: 0.5 })
              }}
            >
              <i className='ri-user-add-line' />
            </IconButton>
          </span>
        </Tooltip>
      </Box>

      {/* Registration Dialog */}
      <Dialog open={registerOpen} onClose={() => !saving && setRegisterOpen(false)} fullWidth maxWidth='sm'>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <i className='ri-user-add-line' style={{ color: 'var(--mui-palette-primary-main)' }} />
          <span>{locale === 'ar' ? 'تسجيل موظف جديد' : 'Register New Employee'}</span>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label={locale === 'ar' ? 'الاسم الكامل (English)' : 'Full Name (EN)'}
                  variant='filled'
                  value={newUser.fullName || ''}
                  onChange={e => setNewUser({ ...newUser, fullName: e.target.value })}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label={locale === 'ar' ? 'الاسم الكامل (Arabic)' : 'Full Name (AR)'}
                  variant='filled'
                  value={newUser.fullNameAr || ''}
                  onChange={e => setNewUser({ ...newUser, fullNameAr: e.target.value })}
                  inputProps={{ dir: 'rtl' }}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  label={locale === 'ar' ? 'البريد الإلكتروني' : 'Email Address'}
                  variant='filled'
                  value={newUser.email || ''}
                  onChange={e => setNewUser({ ...newUser, email: e.target.value })}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label={locale === 'ar' ? 'المسمى الوظيفي (English)' : 'Job Title (EN)'}
                  variant='filled'
                  value={newUser.jobTitle || ''}
                  onChange={e => setNewUser({ ...newUser, jobTitle: e.target.value })}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label={locale === 'ar' ? 'المسمى الوظيفي (Arabic)' : 'Job Title (AR)'}
                  variant='filled'
                  value={newUser.jobTitleAr || ''}
                  onChange={e => setNewUser({ ...newUser, jobTitleAr: e.target.value })}
                  inputProps={{ dir: 'rtl' }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label={locale === 'ar' ? 'الجنس' : 'Gender'}
                  variant='filled'
                  select
                  value={newUser.gender || '0'}
                  onChange={e => setNewUser({ ...newUser, gender: e.target.value })}
                >
                  <MenuItem value='0'>{locale === 'ar' ? 'ذكر' : 'Male'}</MenuItem>
                  <MenuItem value='1'>{locale === 'ar' ? 'أنثى' : 'Female'}</MenuItem>
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Autocomplete
                  options={departments}
                  getOptionLabel={option => (locale === 'ar' ? option.nameAr : option.name)}
                  value={departments.find(d => d.id === newUser.departmentId) || null}
                  onChange={(_, val) => setNewUser({ ...newUser, departmentId: val?.id || '' })}
                  renderInput={params => (
                    <TextField {...params} label={locale === 'ar' ? 'القسم' : 'Department'} variant='filled' />
                  )}
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button variant='outlined' color='secondary' onClick={() => setRegisterOpen(false)}>
            {locale === 'ar' ? 'إلغاء' : 'Cancel'}
          </Button>
          <Button variant='contained' onClick={handleRegisterSave} disabled={saving}>
            {saving ? <CircularProgress size={20} color='inherit' /> : locale === 'ar' ? 'تسجيل' : 'Register'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default UserPicker
