'use client'

import { useState, useEffect, useRef } from 'react'

import { Box, TextField, Button, IconButton, Typography, Chip, InputAdornment } from '@mui/material'

import { useConfinedSpaceTranslations } from '@/hooks/useConfinedSpaceTranslations'

interface ConfinedSpaceTemplateFiltersProps {
  search: string
  loading: boolean
  onSearchChange: (value: string) => void
  onRefresh: () => void
}

const INPUT_HEIGHT = 40

const DebouncedInput = ({
  value: initialValue,
  onChange,
  debounce = 400,
  ...props
}: {
  value: string
  onChange: (value: string) => void
  debounce?: number
} & Omit<React.ComponentProps<typeof TextField>, 'onChange'>) => {
  const [value, setValue] = useState(initialValue)
  const isMounted = useRef(false)
  const onChangeRef = useRef(onChange)

  onChangeRef.current = onChange

  useEffect(() => { setValue(initialValue) }, [initialValue])

  useEffect(() => {
    if (!isMounted.current) { isMounted.current = true; 

return }

    const timer = setTimeout(() => onChangeRef.current(value), debounce)

    
return () => clearTimeout(timer)
  }, [value, debounce])

  return <TextField {...props} value={value} onChange={e => setValue(e.target.value)} size='small' />
}

const ConfinedSpaceTemplateFilters = ({
  search,
  loading,
  onSearchChange,
  onRefresh
}: ConfinedSpaceTemplateFiltersProps) => {
  const t = useConfinedSpaceTranslations()
  const tl = t?.templates?.list

  return (
    <Box
      sx={{
        display: 'flex',
        gap: 1.5,
        alignItems: 'flex-end',
        flexWrap: 'wrap',
        mb: 2.5,
        p: 2,
        borderRadius: '14px',
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper'
      }}
    >
      <Box sx={{ flex: '1 1 200px', minWidth: 160 }}>
        <Typography
          variant='caption'
          fontWeight={600}
          color='text.secondary'
          sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}
        >
          {tl?.filter?.searchLabel ?? 'Search templates...'}
        </Typography>
        <DebouncedInput
          fullWidth
          placeholder={tl?.filter?.searchLabel ?? 'Search templates...'}
          value={search}
          onChange={onSearchChange}
          InputProps={{
            startAdornment: (
              <InputAdornment position='start'>
                <i className='ri-search-line' style={{ fontSize: 15, opacity: 0.45 }} />
              </InputAdornment>
            )
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              height: INPUT_HEIGHT,
              borderRadius: '10px',
              '& fieldset': { borderColor: 'divider', borderWidth: '1.5px' },
              '&:hover fieldset': { borderColor: 'primary.light' },
              '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' }
            },
            '& .MuiOutlinedInput-input': { fontSize: '0.875rem', py: 0 }
          }}
        />
      </Box>

      <Button
        variant='outlined'
        color='inherit'
        size='small'
        onClick={onRefresh}
        disabled={loading}
        startIcon={<i className='ri-refresh-line' />}
        sx={{
          height: INPUT_HEIGHT,
          borderRadius: '10px',
          fontWeight: 600,
          textTransform: 'none',
          borderColor: 'divider',
          minWidth: 0
        }}
      >
        <i className='ri-refresh-line' />
      </Button>
    </Box>
  )
}

export default ConfinedSpaceTemplateFilters
