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
  Chip
} from '@mui/material'

import { getUsersPaged, createUser } from '@/services/userService'
import { useDictionary } from '@/contexts/DictionaryContext'

interface UserAutocompleteProps {
  label: string
  value: any // string (id) or string[] (ids)
  onChange: (value: any) => void
  multiple?: boolean
  error?: boolean
  helperText?: string
}

const UserAutocomplete = ({ label, value, onChange, multiple = false, error, helperText }: UserAutocompleteProps) => {
  const dictionary = useDictionary()
  const shared = (dictionary['shared'] as any) || {}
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
    roles: ['Employee']
  })

  useEffect(() => {
    let active = true

    // Fetch if opened, OR if there's an initial value that needs resolving
    const hasInitialValue = multiple ? Array.isArray(value) && value.length > 0 : !!value;
    
    if (!open && !hasInitialValue) {
      return undefined
    }

    ;

(async () => {
      setLoading(true)

      try {
        const response = await getUsersPaged({ pageSize: 100 })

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
      // In a real app, this would return the new user with an ID
      await createUser({
        ...newUser,
        password: 'Update@123',
        isActive: true,
        gender: 0
      })

      // Since the API doesn't return the new ID easily in this mock-like service,
      // we'd normally re-fetch or the API would return the full object.
      // For now, we'll just close and let the user pick from the refreshed list next time they open.
      setRegisterOpen(false)
      setNewUser({
        email: '',
        fullName: '',
        fullNameAr: '',
        jobTitle: '',
        jobTitleAr: '',
        employeeId: '',
        roles: ['Employee']
      })

      // Refresh options
      const response = await getUsersPaged({ pageSize: 100 })

      setOptions(response.items || [])

    } catch (err) {
      console.error('Failed to create user', err)
    } finally {
      setSaving(false)
    }
  }

  // Helper to find option by ID
  const getOptionByValue = (val: any) => {
    if (multiple) {
      return options.filter(opt => (val || []).includes(opt.id))
    }


return options.find(opt => opt.id === val) || null
  }

  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
        <Autocomplete
          fullWidth
          multiple={multiple}
          open={open}
          onOpen={() => setOpen(true)}
          onClose={() => setOpen(false)}
          options={options}
          loading={loading}
          value={
            multiple
              ? (Array.isArray(value) ? value.map(v => typeof v === 'string' ? getOptionByValue(v) : v).filter(Boolean) : [])
              : (typeof value === 'string' ? getOptionByValue(value) : value || null)
          }
          getOptionLabel={option => option.fullName || ''}
          isOptionEqualToValue={(option, val) => option.id === val.id}
          onChange={(_, newValue) => {
            onChange(newValue)
          }}
          renderTags={(tagValue, getTagProps) =>
            tagValue.map((option, index) => (
              <Chip
                label={option.fullName}
                {...getTagProps({ index })}
                key={option.id}
                size='small'
                color='primary'
                variant='tonal'
              />
            ))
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
      </Box>

      {/* Registration Dialog (Reused from UserPicker pattern) */}
      <Dialog open={registerOpen} onClose={() => !saving && setRegisterOpen(false)} fullWidth maxWidth='sm'>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <i className='ri-user-add-line' style={{ color: 'var(--mui-palette-primary-main)' }} />
          {shared.RegisterNewEmployee || 'Register New Employee'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label={shared.FullNameEn || 'Full Name (EN)'}
                  variant='filled'
                  value={newUser.fullName}
                  onChange={e => setNewUser({ ...newUser, fullName: e.target.value })}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label={shared.FullNameAr || 'الاسم بالكامل (AR)'}
                  variant='filled'
                  value={newUser.fullNameAr}
                  onChange={e => setNewUser({ ...newUser, fullNameAr: e.target.value })}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  label={shared.Email || 'Email / البريد الإلكتروني'}
                  variant='filled'
                  value={newUser.email}
                  onChange={e => setNewUser({ ...newUser, email: e.target.value })}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label={shared.JobTitleEn || 'Job Title (EN)'}
                  variant='filled'
                  value={newUser.jobTitle}
                  onChange={e => setNewUser({ ...newUser, jobTitle: e.target.value })}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth
                  label={shared.JobTitleAr || 'المسمى الوظيفي (AR)'}
                  variant='filled'
                  value={newUser.jobTitleAr}
                  onChange={e => setNewUser({ ...newUser, jobTitleAr: e.target.value })}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  label={shared.EmployeeID || 'Employee ID / الرقم الوظيفي'}
                  variant='filled'
                  value={newUser.employeeId}
                  onChange={e => setNewUser({ ...newUser, employeeId: e.target.value })}
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button variant='outlined' color='secondary' onClick={() => setRegisterOpen(false)}>
            {shared.Cancel || 'Cancel / إلغاء'}
          </Button>
          <Button variant='contained' onClick={handleRegisterSave} disabled={saving}>
            {saving ? <CircularProgress size={20} color='inherit' /> : (shared.Register || 'Register / تسجيل')}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default UserAutocomplete
