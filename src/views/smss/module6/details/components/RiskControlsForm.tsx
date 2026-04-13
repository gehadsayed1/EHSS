import { useState, useEffect, useMemo, useCallback, useRef } from 'react'
import { Box, Grid, TextField, Button, Typography, Autocomplete, MenuItem, Select, FormControl, InputLabel } from '@mui/material'
import type { RiskControlData, UpdateRiskControlData } from '@/services/riskControlsService'
import { createRiskControl, updateRiskControl } from '@/services/riskControlsService'
import { getDepartments } from '@/services/departmentService'
import { getUsers, type User } from '@/services/usersService'
import { getControlTypeOptions } from '@/constants/controlTypes'

type Props = {
  riskId: string
  editControl?: any
  onSuccess?: () => void
  onControlsAdded?: (newControls: any[]) => void
  onCancel?: () => void
}

const RiskControlsForm = ({ riskId, editControl, onSuccess, onControlsAdded, onCancel }: Props) => {
  const [controls, setControls] = useState<Partial<RiskControlData>[]>([{
    riskRegisterId: riskId,
    controlType: 0,
    description: '',
    descriptionAr: '',
    responsibleUserId: '',
    responsibleDepartmentId: '',
    startDate: '',
    dueDate: '',
    verificationMethod: '',
    verificationMethodAr: ''
  }])

  // Initialize form with editControl data if provided
  useEffect(() => {
    if (editControl) {
      console.log('Initializing edit control data:', editControl)
      setControls([{
        riskRegisterId: riskId,
        controlType: editControl.controlType || 0,
                description: editControl.description || '',
        descriptionAr: editControl.descriptionAr || '',
        responsibleUserId: editControl.responsibleUserId || '',
        responsibleDepartmentId: editControl.responsibleDepartmentId || '',
        startDate: editControl.startDate ? editControl.startDate.split('T')[0] : '',
        dueDate: editControl.dueDate ? editControl.dueDate.split('T')[0] : '',
        verificationMethod: editControl.verificationMethod || '',
        verificationMethodAr: editControl.verificationMethodAr || ''
      }])
    }
  }, [editControl, riskId])

  const [users, setUsers] = useState<User[]>([])
  const [departments, setDepartments] = useState<{ id: string; name: string }[]>([])
  const [loading, setLoading] = useState(false)
  const [dataLoading, setDataLoading] = useState(true)

  // Ensure responsible user is properly set when users are loaded
  useEffect(() => {
    if (editControl && users.length > 0 && controls.length > 0) {
      const currentUserId = controls[0].responsibleUserId
      const editUserId = editControl.responsibleUserId
      
      // If the edit control has a responsible user ID but it's not in the current control state
      if (editUserId && editUserId !== currentUserId) {
        setControls(prev => [{
          ...prev[0],
          responsibleUserId: editUserId
        }])
      }
    }
  }, [editControl, users, controls.length])

  
  useEffect(() => {
    // Fetch users and departments from API
    const fetchData = async () => {
      try {
        console.log('Starting to fetch users and departments...')
        const [usersData, departmentsData] = await Promise.all([
          getUsers(),
          getDepartments()
        ])
        
        console.log('Users fetched:', usersData?.length || 0)
        console.log('Departments fetched:', departmentsData?.length || 0)
        
        setUsers(usersData || [])
        setDepartments(departmentsData || [])
      } catch (error) {
        console.error('Error fetching data:', error)
        // Set empty arrays even on error to allow form to work
        setUsers([])
        setDepartments([])
      } finally {
        console.log('Setting dataLoading to false')
        setDataLoading(false)
      }
    }
    
    // Add timeout fallback to ensure button becomes enabled
    const timeout = setTimeout(() => {
      console.log('Timeout fallback: Setting dataLoading to false')
      setDataLoading(false)
    }, 5000) // 5 second timeout
    
    fetchData()
    
    return () => clearTimeout(timeout)
  }, [])

  // Use refs to prevent function recreation and performance issues
  const timeoutRef = useRef<NodeJS.Timeout | undefined>(undefined)
  
  const handleInputChange = useCallback((index: number, field: string) => (event: any) => {
    let value: any
    
    // Handle different event types properly
    if (event && typeof event === 'object') {
      if ('target' in event && event.target) {
        // Standard form inputs (TextField, Select)
        value = event.target.value
      } else if (event.id !== undefined) {
        // Autocomplete selection (user object with id)
        value = event.id
      } else {
        // Direct value passed (rare case)
        value = event
      }
    } else if (typeof event === 'string' || typeof event === 'number') {
      // Direct string/number value
      value = event
    } else {
      // Fallback
      value = event
    }
    
    // For Select fields (controlType), update immediately without debouncing
    if (field === 'controlType') {
      setControls(prev => {
        const newControls = [...prev]
        newControls[index] = { ...newControls[index], [field]: value }
        return newControls
      })
      return
    }
    
    // For Autocomplete fields, update immediately without debouncing
    if (field === 'responsibleUserId' || field === 'responsibleDepartmentId') {
      setControls(prev => {
        const newControls = [...prev]
        newControls[index] = { ...newControls[index], [field]: value || '' }
        return newControls
      })
      return
    }
    
    // For text fields, use debouncing
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    
    timeoutRef.current = setTimeout(() => {
      setControls(prev => {
        const newControls = [...prev]
        newControls[index] = { ...newControls[index], [field]: value }
        return newControls
      })
    }, 50) // 50ms debounce
  }, [])

  const addControl = () => {
    const newControls = [...controls, {
      riskRegisterId: riskId,
      controlType: 0,
      description: '',
      descriptionAr: '',
      responsibleUserId: '',
      responsibleDepartmentId: '',
      startDate: '',
      dueDate: '',
      verificationMethod: '',
      verificationMethodAr: ''
    }]
    setControls(newControls)
  }

  const removeControl = (index: number) => {
    if (controls.length > 1) {
      setControls(prev => prev.filter((_, i) => i !== index))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      if (editControl) {
        // Update existing control with correct payload structure
        const controlData = controls[0] as RiskControlData
        console.log('Edit form data:', controlData)
        const updatePayload: UpdateRiskControlData = {
          id: editControl.id,
          description: controlData.description || '',
          descriptionAr: controlData.descriptionAr || '',
          responsibleUserId: controlData.responsibleUserId || '',
          responsibleDepartmentId: controlData.responsibleDepartmentId || '',
          dueDate: controlData.dueDate ? new Date(controlData.dueDate).toISOString() : '',
          verificationMethod: controlData.verificationMethod || '',
          verificationMethodAr: controlData.verificationMethodAr || ''
        }
        console.log('Update payload:', updatePayload)
        await updateRiskControl(editControl.id, updatePayload)
        onSuccess?.()
      } else {
        // Create new controls
        const promises = controls.map(control => {
          const createPayload = {
            riskRegisterId: control.riskRegisterId || riskId,
            controlType: control.controlType || 0,
            description: control.description || '',
            descriptionAr: control.descriptionAr || '',
            responsibleUserId: control.responsibleUserId || '',
            responsibleDepartmentId: control.responsibleDepartmentId || '',
            startDate: control.startDate ? new Date(control.startDate).toISOString() : new Date().toISOString(),
            dueDate: control.dueDate ? new Date(control.dueDate).toISOString() : new Date().toISOString(),
            verificationMethod: control.verificationMethod || '',
            verificationMethodAr: control.verificationMethodAr || ''
          }
          return createRiskControl(createPayload as RiskControlData)
        })
        await Promise.all(promises)
        onSuccess?.()
      }
    } catch (error) {
      console.error('Error saving control:', error)
      
      // Handle specific error types
      if (error instanceof Error) {
        if (error.message.includes('Authentication failed')) {
          // Redirect to login or show authentication error
          window.location.href = '/login'
          return
        }
        if (error.message.includes('Network connection failed')) {
          // Show network error message
          alert('Network connection failed. Please check your internet connection and try again.')
          return
        }
      }
      
      // Generic error handling
      const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred'
      alert(`Failed to save risk control: ${errorMessage}`)
    } finally {
      setLoading(false)
    }
  }

  // Memoized lookup functions to avoid hooks order violations
  const getUserById = useCallback((userId: string | undefined) => {
    if (!userId) return null
    return users.find(user => user.id === userId) || null
  }, [users])

  const getDepartmentById = useCallback((deptId: string | undefined) => {
    if (!deptId) return null
    return departments.find(dept => dept.id === deptId) || null
  }, [departments])

  // Memoized control type options
  const controlTypeOptions = useMemo(() => getControlTypeOptions('en'), [])

  if (dataLoading) {
    return (
      <Box sx={{ p: 2, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
        <Typography>Loading data...</Typography>
      </Box>
    )
  }

  return (
      <Box component="form" onSubmit={handleSubmit} sx={{ p: 2 }}>
        <Typography variant="h6" sx={{ mb: 3 }}>
          {editControl ? 'Edit Risk Control' : 'Add Risk Controls'}
        </Typography>
        
        {controls.map((control, index) => (
          <Box key={index} sx={{ mb: 4, p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="subtitle1" fontWeight={600}>
                Control #{index + 1}
              </Typography>
              {!editControl && controls.length > 1 && (
                <Button 
                  type="button"
                  variant="text" 
                  color="error"
                  startIcon={<i className="ri-delete-bin-line" />}
                  onClick={() => removeControl(index)}
                  size="small"
                >
                  Remove
                </Button>
              )}
            </Box>
            
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, md: 6 }}>
                {editControl ? (
                  <TextField
                    fullWidth
                    label="Control Type"
                    value={controlTypeOptions.find(option => option.value === (control.controlType || 0))?.label || ''}
                    InputProps={{
                      readOnly: true,
                    }}
                    sx={{
                      '& .MuiInputBase-input.MuiInputBase-input': {
                        backgroundColor: 'action.disabled',
                        cursor: 'not-allowed'
                      }
                    }}
                  />
                ) : (
                  <FormControl fullWidth>
                    <InputLabel>Control Type</InputLabel>
                    <Select
                      value={control.controlType || 0}
                      onChange={(e) => handleInputChange(index, 'controlType')(e)}
                      label="Control Type"
                    >
                      {controlTypeOptions.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                )}
              </Grid>

              
              <Grid size={{ xs: 12, md: 6 }}>
                <Autocomplete
                  fullWidth
                  options={users}
                  getOptionLabel={(user) => `${user.fullName} (${user.fullNameAr})`}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Responsible User"
                      placeholder="Select responsible user"
                      disabled={dataLoading}
                    />
                  )}
                  value={getUserById(control.responsibleUserId) || null}
                  onChange={(_, newValue) => {
                    handleInputChange(index, 'responsibleUserId')(newValue?.id || '')
                  }}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <Autocomplete
                  fullWidth
                  options={departments}
                  getOptionLabel={(dept) => dept.name}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Responsible Department"
                      placeholder="Select responsible department"
                      disabled={dataLoading}
                    />
                  )}
                  value={getDepartmentById(control.responsibleDepartmentId) || null}
                  onChange={(_, newValue) => {
                    handleInputChange(index, 'responsibleDepartmentId')(newValue?.id || '')
                  }}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label="Start Date"
                  type="date"
                  value={control.startDate || ''}
                  onChange={(e) => handleInputChange(index, 'startDate')(e)}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label="Due Date"
                  type="date"
                  value={control.dueDate || ''}
                  onChange={(e) => handleInputChange(index, 'dueDate')(e)}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  label="Description (English)"
                  multiline
                  rows={3}
                  value={control.description || ''}
                  onChange={(e) => handleInputChange(index, 'description')(e)}
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  label="Description (Arabic)"
                  multiline
                  rows={3}
                  value={control.descriptionAr || ''}
                  onChange={(e) => handleInputChange(index, 'descriptionAr')(e)}
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  label="Verification Method (English)"
                  multiline
                  rows={2}
                  value={control.verificationMethod || ''}
                  onChange={(e) => handleInputChange(index, 'verificationMethod')(e)}
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  label="Verification Method (Arabic)"
                  multiline
                  rows={2}
                  value={control.verificationMethodAr || ''}
                  onChange={(e) => handleInputChange(index, 'verificationMethodAr')(e)}
                />
              </Grid>
            </Grid>
          </Box>
        ))}

        <Grid size={{ xs: 12 }}>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'space-between', alignItems: 'center' }}>
            {!editControl && (
              <Button 
                type="button" 
                variant="outlined" 
                startIcon={<i className="ri-add-line" />}
                onClick={addControl}
                disabled={loading || dataLoading}
              >
                Add Control
              </Button>
            )}
            <Box sx={{ display: 'flex', gap: 2, ml: editControl ? 'auto' : 0 }}>
              <Button onClick={onCancel} disabled={loading}>
                Cancel
              </Button>
              <Button type="submit" variant="contained" disabled={loading}>
                {loading 
                  ? (editControl ? 'Updating Control...' : `Submitting ${controls.length} Control${controls.length > 1 ? 's' : ''}...`)
                  : (editControl ? 'Update Control' : `Submit ${controls.length} Control${controls.length > 1 ? 's' : ''}`)
                }
              </Button>
            </Box>
          </Box>
        </Grid>
      </Box>
  )
}

export default RiskControlsForm
