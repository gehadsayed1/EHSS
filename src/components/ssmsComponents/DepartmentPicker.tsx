'use client'

import { useState, useEffect } from 'react'

import { Autocomplete, TextField, CircularProgress } from '@mui/material'

import { getDepartments } from '@/services/departmentService'

interface DepartmentPickerProps {
  label: string
  value: string // department id
  onChange: (value: string) => void
  error?: boolean
  helperText?: string
  locale?: string
}

const DepartmentPicker = ({ label, value, onChange, error, helperText, locale }: DepartmentPickerProps) => {
  const [open, setOpen] = useState(false)
  const [options, setOptions] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let active = true

    if (!open) return undefined

    ;(async () => {
      setLoading(true)

      try {
        const departments = await getDepartments()

        if (active) setOptions(departments)
      } catch (err) {
        console.error('Failed to fetch departments', err)
      } finally {
        setLoading(false)
      }
    })()

    return () => { active = false }
  }, [open])

  const selectedOption = options.find(o => o.id === value) || null

  return (
    <Autocomplete
      fullWidth
      open={open}
      onOpen={() => setOpen(true)}
      onClose={() => setOpen(false)}
      options={options}
      loading={loading}
      value={selectedOption}
      getOptionLabel={option => (locale === 'ar' ? option.nameAr || option.name : option.name) || ''}
      isOptionEqualToValue={(option, val) => option.id === val?.id}
      onChange={(_, newVal) => {
        onChange(newVal?.id || '')
      }}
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
  )
}

export default DepartmentPicker
