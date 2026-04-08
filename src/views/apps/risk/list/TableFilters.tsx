// React Imports
import { useState, useEffect } from 'react'

// MUI Imports
import CardContent from '@mui/material/CardContent'
import FormControl from '@mui/material/FormControl'
import Grid from '@mui/material/Grid'
import InputLabel from '@mui/material/InputLabel'
import MenuItem from '@mui/material/MenuItem'
import Select from '@mui/material/Select'
import { styled } from '@mui/material/styles'

// Type Imports
import type { RiskDataType } from '@/services/riskService'

// Util Imports
import { useDictionary } from '@/contexts/DictionaryContext'

type TableFiltersProps = {
  setFilters: (filters: { status: string; departmentId: string }) => void
  risksData?: RiskDataType[]
  departments?: { id: string; name: string }[]
  statuses?: { status: number; statusName: string }[]
}

// Custom Styled Components
const CustomFormControl = styled(FormControl)(({ theme }) => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: 8,
    backgroundColor: theme.palette.background.paper,
    transition: 'all 0.2s ease-in-out',
    '&:hover': {
      backgroundColor: theme.palette.action.hover,
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: theme.palette.primary.main,
        borderWidth: 2,
      },
    },
    '&.Mui-focused': {
      backgroundColor: theme.palette.background.paper,
      '& .MuiOutlinedInput-notchedOutline': {
        borderColor: theme.palette.primary.main,
        borderWidth: 2,
        boxShadow: `0 0 0 3px ${theme.palette.primary.main}15`,
      },
    },
  },
  '& .MuiInputLabel-root': {
    fontWeight: 500,
    color: theme.palette.text.secondary,
    backgroundColor: 'transparent',
    '&.Mui-focused': {
      color: theme.palette.primary.main,
      fontWeight: 600,
    },
    '&.MuiInputLabel-shrink': {
      transform: 'translate(14px, -9px) scale(0.75)',
    },
  },
  '& .MuiSelect-select': {
    padding: '16.5px 14px',
    fontSize: '0.875rem',
    fontWeight: 400,
    backgroundColor: 'transparent',
  },
  '& .MuiMenuItem-root': {
    borderRadius: 6,
    margin: '1px 4px',
    padding: '8px 12px',
    fontSize: '0.875rem',
    transition: 'all 0.2s ease-in-out',
    '&:hover': {
      backgroundColor: theme.palette.primary.main + '15',
      color: theme.palette.primary.main,
    },
    '&.Mui-selected': {
      backgroundColor: theme.palette.primary.main + '20',
      color: theme.palette.primary.main,
      fontWeight: 500,
      '&:hover': {
        backgroundColor: theme.palette.primary.main + '30',
      },
    },
  },
}))

const CustomSelect = styled(Select)(({ theme }) => ({
  '& .MuiSelect-icon': {
    color: theme.palette.primary.main,
    fontSize: '1.25rem',
    transition: 'transform 0.2s ease-in-out',
  },
  '&[aria-expanded="true"] .MuiSelect-icon': {
    transform: 'rotate(180deg)',
  },
}))

// Alternative filled variant
const FilledFormControl = styled(FormControl)(({ theme }) => ({
  '& .MuiFilledInput-root': {
    borderRadius: 8,
    backgroundColor: theme.palette.action.hover,
    transition: 'all 0.2s ease-in-out',
    '&:hover': {
      backgroundColor: theme.palette.action.selected,
    },
    '&.Mui-focused': {
      backgroundColor: theme.palette.background.paper,
      borderBottomColor: theme.palette.primary.main,
    },
  },
  '& .MuiInputLabel-root': {
    fontWeight: 500,
    color: theme.palette.text.secondary,
    '&.Mui-focused': {
      color: theme.palette.primary.main,
      fontWeight: 600,
    },
  },
  '& .MuiSelect-select': {
    padding: '20px 12px 8px',
    fontSize: '0.875rem',
    fontWeight: 400,
  },
  '& .MuiMenuItem-root': {
    borderRadius: 6,
    margin: '1px 4px',
    padding: '8px 12px',
    fontSize: '0.875rem',
    transition: 'all 0.2s ease-in-out',
    '&:hover': {
      backgroundColor: theme.palette.primary.main + '15',
      color: theme.palette.primary.main,
    },
    '&.Mui-selected': {
      backgroundColor: theme.palette.primary.main + '20',
      color: theme.palette.primary.main,
      fontWeight: 500,
    },
  },
}))

const TableFilters = ({ setFilters, risksData, departments = [], statuses = [] }: TableFiltersProps) => {
  // Hooks
  const dictionary = useDictionary()
  
  // Fallback translations
  const t = dictionary?.risk?.table?.filter || {
    status: 'Filter by Status',
    department: 'Filter by Department',
    allStatuses: 'All Statuses',
    allDepartments: 'All Departments'
  }
  
  // States
  const [status, setStatus] = useState<string>('')
  const [departmentId, setDepartmentId] = useState<string>('')

  useEffect(() => {
    setFilters({ status, departmentId })
  }, [status, departmentId, setFilters])

  return (
    <CardContent>
      <Grid container spacing={4}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <CustomFormControl fullWidth variant="outlined">
            <InputLabel id='status-select'>
              {t.status}
            </InputLabel>
            <CustomSelect
              fullWidth
              id='select-status'
              value={status}
              onChange={e => setStatus(e.target.value as string)}
              label={t.status}
              labelId='status-select'
              displayEmpty
            >
              <MenuItem value='' sx={{ fontStyle: 'italic', color: 'text.secondary' }}>
                {t.allStatuses}
              </MenuItem>
              {statuses.map(status => (
                <MenuItem key={status.status} value={status.status.toString()}>
                  {status.statusName}
                </MenuItem>
              ))}
            </CustomSelect>
          </CustomFormControl>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <CustomFormControl fullWidth variant="outlined">
            <InputLabel id='department-select'>
              {t.department}
            </InputLabel>
            <CustomSelect
              fullWidth
              id='select-department'
              value={departmentId}
              onChange={e => setDepartmentId(e.target.value as string)}
              label={t.department}
              labelId='department-select'
              displayEmpty
            >
              <MenuItem value='' sx={{ fontStyle: 'italic', color: 'text.secondary' }}>
                {t.allDepartments}
              </MenuItem>
              {departments.map(dept => (
                <MenuItem key={dept.id} value={dept.id}>
                  {dept.name}
                </MenuItem>
              ))}
            </CustomSelect>
          </CustomFormControl>
        </Grid>
              </Grid>
    </CardContent>
  )
}

export default TableFilters
