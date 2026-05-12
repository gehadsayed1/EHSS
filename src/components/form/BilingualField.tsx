'use client'

import { useState, useEffect } from 'react'

import { Controller } from 'react-hook-form'
import type { Control } from 'react-hook-form'
import { Box, TextField, Typography, ToggleButton, ToggleButtonGroup } from '@mui/material'

interface BilingualFieldProps {
  label: string
  enName: string
  arName: string
  control: Control<any>
  enError?: string
  arError?: string
  enRules?: any
  arRules?: any
  multiline?: boolean
  rows?: number
  defaultLang?: 'ar' | 'en'
  variant?: 'filled' | 'outlined' | 'standard'
  fieldSx?: any
}

const BilingualField = ({
  label,
  enName,
  arName,
  control,
  enError,
  arError,
  enRules,
  arRules,
  multiline = false,
  rows = 1,
  defaultLang = 'en',
  variant = 'filled',
  fieldSx
}: BilingualFieldProps) => {
  const [activeLang, setActiveLang] = useState<'ar' | 'en'>(defaultLang)

  // Auto switch to the language that has a validation error
  useEffect(() => {
    if (activeLang === 'en' && !enError && arError) setActiveLang('ar')
    else if (activeLang === 'ar' && !arError && enError) setActiveLang('en')
  }, [enError, arError]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Typography variant='caption' sx={{ fontWeight: 600, color: 'text.secondary' }}>
          {label}
        </Typography>
        <ToggleButtonGroup
          size='small'
          exclusive
          value={activeLang}
          onChange={(_, val) => val && setActiveLang(val)}
          sx={{
            '& .MuiToggleButton-root': {
              px: 1.5,
              py: 0.25,
              fontSize: '0.7rem',
              fontWeight: 700,
              lineHeight: 1.4,
              borderRadius: '6px !important',
              mx: 0.25,
              border: '1px solid',
              borderColor: 'divider'
            }
          }}
        >
          <ToggleButton value='ar' color={arError ? 'error' : 'primary'}>
            AR
            {arError && activeLang !== 'ar' && (
              <Box
                component='span'
                sx={{
                  ml: 0.5,
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  bgcolor: 'error.main',
                  display: 'inline-block'
                }}
              />
            )}
          </ToggleButton>
          <ToggleButton value='en' color={enError ? 'error' : 'primary'}>
            EN
            {enError && activeLang !== 'en' && (
              <Box
                component='span'
                sx={{
                  ml: 0.5,
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  bgcolor: 'error.main',
                  display: 'inline-block'
                }}
              />
            )}
          </ToggleButton>
        </ToggleButtonGroup>
      </Box>
      {/* Render both controllers but hide the inactive one to keep RHF state alive */}
      <Box sx={{ display: activeLang === 'en' ? 'block' : 'none' }}>
        <Controller
          name={enName}
          control={control}
          rules={enRules}
          render={({ field: { ref, value, onChange, onBlur, name } }) => (
            <TextField
              inputRef={ref}
              name={name}
              value={typeof value === 'string' ? value : ''}
              onChange={onChange}
              onBlur={onBlur}
              fullWidth
              variant={variant}
              multiline={multiline}
              rows={multiline ? rows : undefined}
              placeholder={label}
              autoComplete='off'
              error={Boolean(enError)}
              helperText={enError}
              sx={fieldSx}
            />
          )}
        />
      </Box>
      <Box sx={{ display: activeLang === 'ar' ? 'block' : 'none' }}>
        <Controller
          name={arName}
          control={control}
          rules={arRules}
          render={({ field: { ref, value, onChange, onBlur, name } }) => (
            <TextField
              inputRef={ref}
              name={name}
              value={typeof value === 'string' ? value : ''}
              onChange={onChange}
              onBlur={onBlur}
              fullWidth
              variant={variant}
              multiline={multiline}
              rows={multiline ? rows : undefined}
              placeholder={label}
              dir='rtl'
              autoComplete='off'
              error={Boolean(arError)}
              helperText={arError}
              sx={fieldSx}
            />
          )}
        />
      </Box>
    </Box>
  )
}

export default BilingualField
