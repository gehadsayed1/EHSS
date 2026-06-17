// React Imports
import { useState, useEffect } from 'react'

// Next Imports

// MUI Imports
import Drawer from '@mui/material/Drawer'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import FormControl from '@mui/material/FormControl'
import InputLabel from '@mui/material/InputLabel'
import Select from '@mui/material/Select'
import MenuItem from '@mui/material/MenuItem'
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Divider from '@mui/material/Divider'
import IconButton from '@mui/material/IconButton'

import { useLocale } from '@/app/[lang]/(modules)/risk-management/_context/LocaleContext'

// Type Imports
import type { RiskDataType } from '@/services/riskService'
import type { Locale } from '@configs/i18n'
import { createRiskAction, updateRiskAction } from '@/server/actions/riskActions'

// Util Imports
import { getLocalizedUrl } from '@/utils/i18n'

type Props = {
  open: boolean
  handleClose: () => void
  riskData?: RiskDataType | null
  departments?: { id: string; name: string }[]
  users?: { id: string; name: string }[]
  statuses?: { status: string; statusName: string }[]
  onSuccess?: () => void
}

type RiskData = {
  title: string
  titleAr: string
  description: string
  descriptionAr: string
  departmentId: string
  riskOwnerId: string
  currentControls: string
  currentControlsAr: string
  requiredControls: string
  requiredControlsAr: string
  implementationDueDate: string
  status: string
}

const AddRiskDrawer = ({
  open,
  handleClose,
  riskData,
  departments = [],
  users = [],
  statuses = [],
  onSuccess
}: Props) => {
  // States
  const [formData, setFormData] = useState<RiskData>({
    title: '',
    titleAr: '',
    description: '',
    descriptionAr: '',
    departmentId: '',
    riskOwnerId: '',
    currentControls: '',
    currentControlsAr: '',
    requiredControls: '',
    requiredControlsAr: '',
    implementationDueDate: '',
    status: ''
  })

  const [loading, setLoading] = useState(false)

  // Hooks
  const locale = useLocale()

  const isEdit = riskData !== null

  useEffect(() => {
    if (open && riskData) {
      setFormData({
        title: riskData.title || '',
        titleAr: riskData.titleAr || '',
        description: riskData.description || '',
        descriptionAr: riskData.descriptionAr || '',
        departmentId: riskData.departmentId || '',
        riskOwnerId: riskData.riskOwnerId || '',
        currentControls: riskData.currentControls || '',
        currentControlsAr: riskData.currentControlsAr || '',
        requiredControls: riskData.requiredControls || '',
        requiredControlsAr: riskData.requiredControlsAr || '',
        implementationDueDate: riskData.implementationDueDate || '',
        status: String(riskData.status || '')
      })
    } else if (open) {
      setFormData({
        title: '',
        titleAr: '',
        description: '',
        descriptionAr: '',
        departmentId: '',
        riskOwnerId: '',
        currentControls: '',
        currentControlsAr: '',
        requiredControls: '',
        requiredControlsAr: '',
        implementationDueDate: '',
        status: ''
      })
    }
  }, [open, riskData])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      if (isEdit && riskData) {
        const result = await updateRiskAction(riskData.id, { ...formData, status: Number(formData.status) } as any)

        if (!result.success) throw new Error(result.error ?? 'Failed to update risk')
        console.log('Risk updated successfully')
      } else {
        const result = await createRiskAction({ ...formData, status: Number(formData.status) } as any)

        if (!result.success) throw new Error(result.error ?? 'Failed to create risk')
        console.log('Risk added successfully')
      }

      // Call onSuccess callback to refresh the table
      if (onSuccess) {
        onSuccess()
      }

      // Close drawer on success
      handleClose()
    } catch (error) {
      console.error('Error saving risk:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange =
    (field: keyof RiskData) => (event: React.ChangeEvent<HTMLInputElement | { name?: string; value: unknown }>) => {
      setFormData(prev => ({
        ...prev,
        [field]: event.target.value
      }))
    }

  const handleSelectChange = (field: keyof RiskData) => (event: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value
    }))
  }

  return (
    <Drawer
      open={open}
      anchor='right'
      variant='temporary'
      onClose={handleClose}
      ModalProps={{ keepMounted: true }}
      sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: 400 } } }}
    >
      <div className='flex items-center justify-between pli-6 plb-5'>
        <Typography variant='h5'>{isEdit ? 'Edit Risk' : 'Add New Risk'}</Typography>
        <IconButton size='small' onClick={handleClose}>
          <i className='ri-close-line text-2xl' />
        </IconButton>
      </div>
      <Divider />
      <div className='p-6'>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={5}>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label='Title (English)'
                value={formData.title}
                onChange={handleInputChange('title')}
                required
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label='Title (Arabic)'
                value={formData.titleAr}
                onChange={handleInputChange('titleAr')}
                required
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label='Description (English)'
                multiline
                rows={3}
                value={formData.description}
                onChange={handleInputChange('description')}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label='Description (Arabic)'
                multiline
                rows={3}
                value={formData.descriptionAr}
                onChange={handleInputChange('descriptionAr')}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth>
                <InputLabel id='department-select'>Department</InputLabel>
                <Select
                  fullWidth
                  id='department-select'
                  value={formData.departmentId}
                  onChange={handleSelectChange('departmentId')}
                  label='Department'
                  labelId='department-select'
                  required
                >
                  {departments.map(dept => (
                    <MenuItem key={dept.id} value={dept.id}>
                      {dept.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth>
                <InputLabel id='risk-owner-select'>Risk Owner</InputLabel>
                <Select
                  fullWidth
                  id='risk-owner-select'
                  value={formData.riskOwnerId}
                  onChange={handleSelectChange('riskOwnerId')}
                  label='Risk Owner'
                  labelId='risk-owner-select'
                  required
                >
                  {users.map(user => (
                    <MenuItem key={user.id} value={user.id}>
                      {user.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label='Current Controls (English)'
                multiline
                rows={2}
                value={formData.currentControls}
                onChange={handleInputChange('currentControls')}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label='Current Controls (Arabic)'
                multiline
                rows={2}
                value={formData.currentControlsAr}
                onChange={handleInputChange('currentControlsAr')}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label='Required Controls (English)'
                multiline
                rows={2}
                value={formData.requiredControls}
                onChange={handleInputChange('requiredControls')}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                label='Required Controls (Arabic)'
                multiline
                rows={2}
                value={formData.requiredControlsAr}
                onChange={handleInputChange('requiredControlsAr')}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                type='date'
                label='Implementation Due Date'
                value={formData.implementationDueDate}
                onChange={handleInputChange('implementationDueDate')}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <FormControl fullWidth>
                <InputLabel id='status-select'>Status</InputLabel>
                <Select
                  fullWidth
                  id='status-select'
                  value={formData.status}
                  onChange={handleSelectChange('status')}
                  label='Status'
                  labelId='status-select'
                  required
                >
                  {statuses.map(status => (
                    <MenuItem key={status.status} value={status.status}>
                      {status.statusName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>

          <div className='flex items-center gap-4 mt-6'>
            <Button variant='outlined' color='secondary' onClick={handleClose} disabled={loading}>
              Cancel
            </Button>
            <Button type='submit' variant='contained' disabled={loading}>
              {loading ? 'Saving...' : isEdit ? 'Update' : 'Add'} Risk
            </Button>
          </div>
        </form>
      </div>
    </Drawer>
  )
}

export default AddRiskDrawer
