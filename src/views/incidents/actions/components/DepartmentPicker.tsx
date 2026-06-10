'use client'

import { useState, useEffect } from 'react'

import { Autocomplete, TextField, CircularProgress } from '@mui/material'

import { getDepartments } from '@/services/departmentService'

export default function DepartmentPicker({
  label,
  value,
  onChange,
  locale
}: {
  label: string
  value: string
  onChange: (val: string) => void
  locale?: string
}) {
  const [open, setOpen] = useState(false)
  const [options, setOptions] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!open) return
    let active = true

    ;(async () => {
      setLoading(true)

      try {
        const depts = await getDepartments()

        if (active) setOptions(depts)
      } finally {
        setLoading(false)
      }
    })()

    return () => {
      active = false
    }
  }, [open])

  const selected = options.find(o => o.id === value) || null

  return (
    <Autocomplete
      fullWidth
      open={open}
      onOpen={() => setOpen(true)}
      onClose={() => setOpen(false)}
      options={options}
      loading={loading}
      value={selected}
      getOptionLabel={opt => (locale === 'ar' ? opt.nameAr || opt.name : opt.name) || ''}
      isOptionEqualToValue={(opt, val) => opt.id === val?.id}
      onChange={(_, newVal) => onChange(newVal?.id || '')}
      renderInput={params => (
        <TextField
          {...params}
          label={label}
          variant='filled'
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
