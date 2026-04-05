// React Imports
import { useState, useEffect } from 'react'

// MUI Imports
import CardContent from '@mui/material/CardContent'
import FormControl from '@mui/material/FormControl'
import Grid from '@mui/material/Grid'
import InputLabel from '@mui/material/InputLabel'
import MenuItem from '@mui/material/MenuItem'
import Select from '@mui/material/Select'

// Type Imports
import type { RiskDataType } from '@/services/riskService'

type TableFiltersProps = {
  setFilters: (filters: { status: string; departmentId: string }) => void
  risksData?: RiskDataType[]
  departments?: { id: string; name: string }[]
  statuses?: { status: string; statusName: string }[]
}

const TableFilters = ({ setFilters, risksData, departments = [], statuses = [] }: TableFiltersProps) => {
  // States
  const [status, setStatus] = useState<string>('')
  const [departmentId, setDepartmentId] = useState<string>('')

  useEffect(() => {
    setFilters({ status, departmentId })
  }, [status, departmentId, setFilters])

  return (
    <CardContent>
      <Grid container spacing={5}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <FormControl fullWidth>
            <InputLabel id='status-select'>Select Status</InputLabel>
            <Select
              fullWidth
              id='select-status'
              value={status}
              onChange={e => setStatus(e.target.value)}
              label='Select Status'
              labelId='status-select'
              inputProps={{ placeholder: 'Select Status' }}
            >
              <MenuItem value=''>All Statuses</MenuItem>
              {statuses.map(status => (
                <MenuItem key={status.status} value={status.status}>
                  {status.statusName}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <FormControl fullWidth>
            <InputLabel id='department-select'>Select Department</InputLabel>
            <Select
              fullWidth
              id='select-department'
              value={departmentId}
              onChange={e => setDepartmentId(e.target.value)}
              label='Select Department'
              labelId='department-select'
              inputProps={{ placeholder: 'Select Department' }}
            >
              <MenuItem value=''>All Departments</MenuItem>
              {departments.map(dept => (
                <MenuItem key={dept.id} value={dept.id}>
                  {dept.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
      </Grid>
    </CardContent>
  )
}

export default TableFilters
