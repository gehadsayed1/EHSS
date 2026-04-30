import React, { useState, useMemo, useEffect } from 'react'

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Checkbox,
  FormControlLabel,
  Typography,
  Divider,
  Box,
  Grid
} from '@mui/material'

// --- Types Definitions ---

interface UserPermissionsResponse {
  userId: string
  fullName: string
  email: string
  roles: string[]
  rolePermissions: string[]
  customPermissions: string[]
  deniedPermissions: string[]
  effectivePermissions: string[]
}

interface SavePermissionsPayload {
  userId: string
  customPermissions: string[]
  deniedPermissions: string[]
}

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  refetch: () => void
  userData: UserPermissionsResponse
  allPermissions: string[]
  onSave?: (payload: SavePermissionsPayload) => Promise<void> | void
  mode?: 'add' | 'edit'
}

// --------------------------

const UpdateUserPermissionDialog: React.FC<Props> = ({
  open,
  setOpen,
  refetch,
  userData,
  allPermissions,
  onSave,
  mode = 'edit'
}) => {
  const [customPermissions, setCustomPermissions] = useState<string[]>([])
  const [deniedPermissions, setDeniedPermissions] = useState<string[]>([])

  useEffect(() => {
    console.log(userData, allPermissions)

    if (userData) {
      setCustomPermissions(userData.customPermissions || [])
      setDeniedPermissions(userData.deniedPermissions || [])
    }
  }, [userData, open])

  const groupedPermissions = useMemo(() => {
    const groups: Record<string, string[]> = {}

    allPermissions?.forEach(perm => {
      const [module] = perm.split('.')

      if (!groups[module]) groups[module] = []
      groups[module].push(perm)
    })

    return groups
  }, [allPermissions])

  const isSelected = (perm: string): boolean => {
    const isUnderRole = userData?.rolePermissions?.includes(perm)
    const isCustom = customPermissions.includes(perm)
    const isDenied = deniedPermissions.includes(perm)

    return (isUnderRole || isCustom) && !isDenied
  }

  const handleToggle = (perm: string) => {
    const isUnderRole = userData?.rolePermissions?.includes(perm)

    if (isUnderRole) {
      setDeniedPermissions(prev => (prev.includes(perm) ? prev.filter(p => p !== perm) : [...prev, perm]))
    } else {
      setCustomPermissions(prev => (prev.includes(perm) ? prev.filter(p => p !== perm) : [...prev, perm]))
    }
  }

  const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      const notInRole = allPermissions.filter(p => !userData?.rolePermissions?.includes(p))

      setCustomPermissions(notInRole)
      setDeniedPermissions([])
    } else {
      setCustomPermissions([])
      setDeniedPermissions(userData?.rolePermissions || [])
    }
  }

  const isAllSelected = allPermissions?.length > 0 && allPermissions.every(perm => isSelected(perm))

  const handleClose = () => setOpen(false)

  const handleSubmit = async () => {
    const payload: SavePermissionsPayload = {
      userId: userData.userId,
      customPermissions,
      deniedPermissions
    }

    console.log(payload)

    //await onSave(payload)
    refetch()
    handleClose()
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth='md' fullWidth>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
        <Box>
          <Typography variant='h6'>تعديل صلاحيات المستخدم</Typography>
          <Typography variant='caption' color='text.secondary'>
            المستخدم: {userData?.fullName} ({mode === 'edit' ? 'تعديل' : 'إضافة'})
          </Typography>
        </Box>
        <FormControlLabel
          control={
            <Checkbox
              checked={isAllSelected}
              indeterminate={!isAllSelected && (customPermissions.length > 0 || deniedPermissions.length > 0)}
              onChange={handleSelectAll}
            />
          }
          label='تحديد الكل'
        />
      </DialogTitle>

      <DialogContent dividers sx={{ backgroundColor: '#fcfcfc' }}>
        {Object.keys(groupedPermissions).map(module => (
          <Box
            key={module}
            sx={{ mb: 4, p: '8px 16px', bgcolor: 'background.paper', borderRadius: '8px', boxShadow: 1 }}
          >
            <Typography
              variant='subtitle1'
              color='primary'
              sx={{ fontWeight: 'bold', mb: 2, borderBottom: '1px solid #eee' }}
            >
              {module}
            </Typography>
            <Grid container spacing={1}>
              {groupedPermissions[module].map(perm => (
                <Grid size={{ xs: 12, md: 6 }} key={perm}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        size='small'
                        checked={isSelected(perm)}
                        onChange={() => handleToggle(perm)}
                        sx={{
                          '&.Mui-checked': {
                            color: userData?.rolePermissions?.includes(perm) ? 'secondary.main' : 'primary.main'
                          }
                        }}
                      />
                    }
                    label={
                      <Typography variant='body2' sx={{ fontSize: '0.85rem' }}>
                        {perm.split('.')[1]}
                      </Typography>
                    }
                  />
                </Grid>
              ))}
            </Grid>
          </Box>
        ))}
      </DialogContent>

      <DialogActions sx={{ p: 2 }}>
        <Button onClick={handleClose} color='inherit'>
          إلغاء
        </Button>
        <Button onClick={handleSubmit} variant='contained' color='primary' disableElevation>
          حفظ التغييرات
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default UpdateUserPermissionDialog
