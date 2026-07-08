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

import { toast } from 'react-toastify'

import { userPermissionService } from '@/services/(companyDataModule)/usrePermissionsService'
import type { User } from '@/types/smss/companyDataModule/userPermissionsTypes'
import { useDictionary } from '@/contexts/DictionaryContext'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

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
  userData: User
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
  const [IsLoading, setIsLoading] = useState<boolean>(false)
  const dictionary = useDictionary()
  const shared = dictionary.shared
  const t = dictionary.module_1.usersPermissions.permissions
  const tUserPerm = dictionary.module_1.usersPermissions
  const [customPermissions, setCustomPermissions] = useState<string[]>([])
  const [deniedPermissions, setDeniedPermissions] = useState<string[]>([])

  const [UserPermissions, setUserPermissions] = useState<UserPermissionsResponse | null>(null)

  const getPermissionLabel = (perm: string, type: 'module' | 'action' | 'full' = 'full') => {
    const [module, action] = perm.split('.') as [string, string]

    const modules = t.modules as Record<string, string>
    const actions = t.actions as Record<string, string>

    const moduleLabel = modules[module] || module
    const actionLabel = actions[action] || action

    if (type === 'module') return moduleLabel
    if (type === 'action') return actionLabel

    return `${moduleLabel} - ${actionLabel}`
  }

  const fetchUserPerms = async () => {
    setIsLoading(true)

    try {
      const data = await userPermissionService.getUserPermissions(userData.id)

      console.log(data)
      setUserPermissions(data)
      setCustomPermissions(data?.customPermissions || [])
      setDeniedPermissions(data?.deniedPermissions || [])
      setIsLoading(false)
    } catch (error) {
      console.error('Error fetching user permissions', error)
    }
  }

  useEffect(() => {
    if (open) fetchUserPerms()
  }, [open])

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
    const isUnderRole = UserPermissions?.rolePermissions?.includes(perm)
    const isCustom = customPermissions.includes(perm)
    const isDenied = deniedPermissions.includes(perm)

    return (isUnderRole || isCustom) && !isDenied
  }

  const handleToggle = (perm: string) => {
    const isUnderRole = UserPermissions?.rolePermissions?.includes(perm)

    if (isUnderRole) {
      setDeniedPermissions(prev => (prev.includes(perm) ? prev.filter(p => p !== perm) : [...prev, perm]))
    } else {
      setCustomPermissions(prev => (prev.includes(perm) ? prev.filter(p => p !== perm) : [...prev, perm]))
    }
  }

  const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      const notInRole = allPermissions.filter(p => !UserPermissions?.rolePermissions?.includes(p))

      setCustomPermissions(notInRole)
      setDeniedPermissions([])
    } else {
      setCustomPermissions([])
      setDeniedPermissions(UserPermissions?.rolePermissions || [])
    }
  }

  const isAllSelected = allPermissions?.length > 0 && allPermissions.every(perm => isSelected(perm))

  const handleClose = () => setOpen(false)

  const handleSubmit = async () => {
    if (!userData.id) {
      toast.error('error use id')

      return
    }

    const payload: SavePermissionsPayload = {
      userId: userData.id,
      customPermissions,
      deniedPermissions
    }

    console.log(payload)

    try {
      let data = await userPermissionService.updateUserPermissions(userData.id, payload)

      console.log(data)
      toast.success(shared.messages.success)
      handleClose()
    } catch (e) {
      console.log(e)
      toast.error(shared.messages.error)
    }

    //await onSave(payload)
    //refetch()
  }

  const handleReset = async () => {
    if (!userData.id) return

    try {
      setIsLoading(true)

      const data = await userPermissionService.resetUserPermissions(userData.id)

      if (data.message) {
        fetchUserPerms()
        toast.success(tUserPerm.messages.resetSuccess)
      }
    } catch (error) {
      console.error('Error resetting permissions', error)
      toast.error(tUserPerm.messages.resetError)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth='md' fullWidth>
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
        <Box>
          <Typography variant='h6'>{tUserPerm.editPermissions}</Typography>
          <Typography variant='caption' color='text.secondary'>
            {tUserPerm.userLabel}: {userData?.fullName} ({mode === 'edit' ? tUserPerm.editMode : tUserPerm.addMode})
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Button
            size='small'
            variant='outlined'
            color='warning'
            onClick={handleReset}
            startIcon={<i className='ri-restart-line' />}
            sx={{ borderRadius: '8px' }}
          >
            {tUserPerm.resetBtn}
          </Button>

          <FormControlLabel
            control={
              <Checkbox
                checked={isAllSelected}
                indeterminate={!isAllSelected && (customPermissions.length > 0 || deniedPermissions.length > 0)}
                onChange={handleSelectAll}
              />
            }
            label={tUserPerm.selectAll}
          />
        </Box>
      </DialogTitle>

      <DialogContent dividers sx={{ backgroundColor: '#fcfcfc' }}>
        <Box
          sx={{
            display: 'flex',
            gap: 4,
            mb: 3,
            p: 1.5,
            bgcolor: 'background.paper',
            borderRadius: '8px',

            flexWrap: 'wrap',
            justifyContent: 'center'
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{ width: 16, height: 16, borderRadius: '50px', bgcolor: 'primary.main' }} />
            <Typography variant='body2' fontWeight='bold' color='text.secondary'>
              {tUserPerm.legend.role}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box sx={{ width: 16, height: 16, borderRadius: '50px', bgcolor: 'success.main' }} />
            <Typography variant='body2' fontWeight='bold' color='text.secondary'>
              {tUserPerm.legend.custom}
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box
              sx={{
                width: 16,
                height: 16,
                borderRadius: '50px',
                bgcolor: 'error.main',
                border: '2px solid #fcfcfc',
                outline: '1px solid #d32f2f'
              }}
            />
            <Typography variant='body2' fontWeight='bold' color='text.secondary'>
              {tUserPerm.legend.denied}
            </Typography>
          </Box>
        </Box>
        {IsLoading ? (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                border: '3px solid',
                borderColor: 'primary.main',
                borderTopColor: 'transparent',
                animation: 'spin 0.8s linear infinite',
                '@keyframes spin': { to: { transform: 'rotate(360deg)' } }
              }}
            />
            <Typography variant='body2' color='text.secondary'>
              {shared.Loading}
            </Typography>
          </Box>
        ) : (
          Object.keys(groupedPermissions).map(module => (
            <Box
              key={module}
              sx={{ mb: 4, p: '8px 16px', bgcolor: 'background.paper', borderRadius: '8px', boxShadow: 1 }}
            >
              <Typography
                variant='subtitle1'
                color='primary'
                sx={{ fontWeight: 'bold', fontSize: '18px', pb: 2, mb: 2, borderBottom: '1px solid #eee' }}
              >
                {getPermissionLabel(module, 'module')}
              </Typography>
              <Grid container spacing={1}>
                {groupedPermissions[module].map(perm => {
                  const isUnderRole = UserPermissions?.rolePermissions?.includes(perm)
                  const isCustom = customPermissions.includes(perm)
                  const isDenied = deniedPermissions.includes(perm)
                  const checked = isSelected(perm)

                  return (
                    <Grid size={{ xs: 12, md: 6 }} key={perm}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            size='small'
                            checked={checked}
                            onChange={() => handleToggle(perm)}
                            sx={{
                              color: isUnderRole && isDenied ? 'error.main !important' : undefined,

                              '&.Mui-checked': {
                                color: isUnderRole ? 'primary.main' : 'success.main'
                              },

                              '&:not(.Mui-checked)': {
                                color: isUnderRole && isDenied ? 'error.main' : undefined
                              }
                            }}
                          />
                        }
                        label={
                          <Typography
                            variant='body2'
                            sx={{
                              fontSize: '0.85rem',
                              fontWeight: isCustom || isDenied ? 'bold' : 'normal',
                              color: isUnderRole && isDenied ? 'error.main' : 'inherit'
                            }}
                          >
                            {getPermissionLabel(perm, 'action')}
                          </Typography>
                        }
                      />
                    </Grid>
                  )
                })}
              </Grid>
            </Box>
          ))
        )}
      </DialogContent>

      <DialogActions sx={{ p: 2, mt: 2, mb: 2 }}>
        <Button onClick={handleClose} color='inherit'>
          {tUserPerm.cancelBtn}
        </Button>
        <PermissionGate permission={PERMISSIONS.USERS.MANAGE_PERMISSIONS}>
          <Button onClick={handleSubmit} variant='contained' color='primary' disableElevation>
            {tUserPerm.saveBtn}
          </Button>
        </PermissionGate>
      </DialogActions>
    </Dialog>
  )
}

export default UpdateUserPermissionDialog
