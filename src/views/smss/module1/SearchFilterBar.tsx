'use client'

import { useEffect, useState } from 'react'

import { Grid, TextField, MenuItem, Card, CardContent } from '@mui/material'

export type FilterField = {
  name: string
  label: string
  type?: 'text' | 'number' | 'date' | 'select'
  options?: { label: string; value: any }[]
  size?: { xs?: number; md?: number }
}

type Props = {
  params: any
  onChange: (params: any) => void
  fields: FilterField[]
}

export default function SearchFilterBar({ params, onChange, fields }: Props) {
  const [localParams, setLocalParams] = useState(params)

  useEffect(() => {
    const timer = setTimeout(() => {
      onChange(localParams)
    }, 500)

    return () => clearTimeout(timer)
  }, [localParams])

  const handleChange = (key: string, value: any) => {
    setLocalParams((prev: any) => ({
      ...prev,
      [key]: value,
      Page: 1
    }))
  }

  const renderField = (field: FilterField) => {
    const value = localParams[field.name] || ''

    switch (field.type) {
      case 'select':
        return (
          <TextField
            select
            fullWidth
            label={field.label}
            value={value}
            onChange={e => handleChange(field.name, e.target.value)}
          >
            {field.options?.map(opt => (
              <MenuItem key={opt.value} value={opt.value}>
                {opt.label}
              </MenuItem>
            ))}
          </TextField>
        )

      case 'date':
        return (
          <TextField
            fullWidth
            type='date'
            label={field.label}
            InputLabelProps={{ shrink: true }}
            value={value ? value.split('T')[0] : ''}
            onChange={e => handleChange(field.name, e.target.value)}
          />
        )

      default:
        return (
          <TextField
            fullWidth
            type={field.type || 'text'}
            label={field.label}
            value={value}
            onChange={e => handleChange(field.name, e.target.value)}
          />
        )
    }
  }

  return (
    <Card sx={{ boxShadow: 0, mb: 3 }}>
      <CardContent>
        <Grid container spacing={2} sx={{ flexWrap: 'nowrap', overflowX: 'auto', pb: 1 }}>
          {fields.map(field => (
            <Grid
              key={field.name}
              size={{
                xs: 6,
                md: field.type == 'text' ? 4 : 2
              }}
              sx={{ flexShrink: 0 }}
            >
              {renderField(field)}
            </Grid>
          ))}
        </Grid>
      </CardContent>
    </Card>
  )
}
