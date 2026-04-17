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

import { getUsersPaged, createUser } from '@/services/userService'

interface UserPickerProps {
  label: string
  value: string
  onChange: (value: string, jobTitle?: string, id?: string) => void
  error?: boolean
  helperText?: string
}

const UserPicker = ({ label, value, onChange, error, helperText }: UserPickerProps) => {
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
      await createUser({
        ...newUser,
        password: 'Update@123', // Default password as discussed
        isActive: true,
        gender: 0
      })

      // Select the newly created user's name
      // Note: If createUser started returning an id, we could pass it here.
      onChange(newUser.fullName, newUser.jobTitle)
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
    } catch (err) {
      console.error('Failed to create user', err)
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
        <Autocomplete
          fullWidth
          open={open}
          onOpen={() => setOpen(true)}
          onClose={() => setOpen(false)}
          isOptionEqualToValue={(option, val) => option.fullName === val}
          getOptionLabel={(option) => typeof option === 'string' ? option : option.fullName}
          options={options}
          loading={loading}
          value={value || ''}
          onChange={(_, newValue) => {
            if (typeof newValue === 'object' && newValue !== null) {
              onChange(newValue.fullName, newValue.jobTitle, newValue.id)
            } else if (typeof newValue === 'string') {
              onChange(newValue)
            }
          }}
          onInputChange={(_, newInputValue) => {
            // Allow manual typing if not found
            if (!options.find(o => o.fullName === newInputValue)) {
              onChange(newInputValue)
            }
          }}
          freeSolo
          renderInput={(params) => (
            <TextField
              {...params}
              label={label}
              variant="filled"
              error={error}
              helperText={helperText}
              InputProps={{
                ...params.InputProps,
                endAdornment: (
                  <>
                    {loading ? <CircularProgress color="inherit" size={20} /> : null}
                    {params.InputProps.endAdornment}
                  </>
                ),
              }}
            />
          )}
        />
        <Tooltip title="Add New Employee / إضافة موظف جديد">
          <IconButton
            color="primary"
            onClick={() => setRegisterOpen(true)}
            sx={{ mt: 1, bgcolor: 'primary.lighter', '&:hover': { bgcolor: 'primary.light' } }}
          >
            <i className="ri-user-add-line" />
          </IconButton>
        </Tooltip>
      </Box>

      {/* Registration Dialog */}
      <Dialog open={registerOpen} onClose={() => !saving && setRegisterOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <i className="ri-user-add-line" style={{ color: 'var(--mui-palette-primary-main)' }} />

        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth label="Full Name (EN)" variant="filled"
                  value={newUser.fullName} onChange={e => setNewUser({...newUser, fullName: e.target.value})}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth label="الاسم بالكامل (AR)" variant="filled"
                  value={newUser.fullNameAr} onChange={e => setNewUser({...newUser, fullNameAr: e.target.value})}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth label="Email / البريد الإلكتروني" variant="filled"
                  value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth label="Job Title (EN)" variant="filled"
                  value={newUser.jobTitle} onChange={e => setNewUser({...newUser, jobTitle: e.target.value})}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <TextField
                  fullWidth label="المسمى الوظيفي (AR)" variant="filled"
                  value={newUser.jobTitleAr} onChange={e => setNewUser({...newUser, jobTitleAr: e.target.value})}
                />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth label="Employee ID / الرقم الوظيفي" variant="filled"
                  value={newUser.employeeId} onChange={e => setNewUser({...newUser, employeeId: e.target.value})}
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button variant="outlined" color="secondary" onClick={() => setRegisterOpen(false)}>Cancel / إلغاء</Button>
          <Button variant="contained" onClick={handleRegisterSave} disabled={saving}>
            {saving ? <CircularProgress size={20} color="inherit" /> : 'Register / تسجيل'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default UserPicker
