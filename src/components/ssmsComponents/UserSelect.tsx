'use client'

import React, { useEffect, useState } from 'react'

import { Autocomplete, TextField, CircularProgress, Box, Typography, Avatar } from '@mui/material'

import { getUsersPaged } from '@/services/userService'
import type { UsersType } from '@/types/apps/userTypes'

type Props = {
  value: string | null
  onChange: (value: string | null) => void
  label?: string
  placeholder?: string
  error?: boolean
  helperText?: string
}

const UserSelect = ({ value, onChange, label, placeholder, error, helperText }: Props) => {
  const [open, setOpen] = useState(false)
  const [options, setOptions] = useState<UsersType[]>([])
  const [loading, setLoading] = useState(false)
  const [searchValue, setSearchValue] = useState('')

  const fetchUsers = async (search: string) => {
    setLoading(true)

    try {
      const response = await getUsersPaged({
        page: 1,
        pageSize: 50,
        searchTerm: search
      })

      setOptions(response.items)

    } catch (err) {
      console.error('Failed to fetch users', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (open) {
      fetchUsers(searchValue)
    }
  }, [open, searchValue])

  const selectedUser = options.find(opt => opt.id.toString() === value) || null

  return (
    <Autocomplete
      open={open}
      onOpen={() => setOpen(true)}
      onClose={() => setOpen(false)}
      options={options}
      loading={loading}
      value={selectedUser}
      onChange={(_, newValue) => {
        onChange(newValue ? newValue.id.toString() : null)
      }}
      onInputChange={(_, newInputValue) => {
        setSearchValue(newInputValue)
      }}
      getOptionLabel={option => option.fullName || option.username || ''}
      isOptionEqualToValue={(option, val) => option.id === val.id}
      renderOption={(props, option) => {
        const { key, ...optionProps } = props as any

        return (
          <Box component="li" key={key} {...optionProps} sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 2 }}>
            <Avatar src={option.avatar} sx={{ width: 32, height: 32 }}>
              {option.fullName?.charAt(0)}
            </Avatar>
            <Box>
              <Typography variant="body1" fontWeight={500}>
                {option.fullName}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {option.email}
              </Typography>
            </Box>
          </Box>
        )
      }}
      renderInput={params => (
        <TextField
          {...params}
          label={label}
          placeholder={placeholder}
          error={error}
          helperText={helperText}
          InputProps={{
            ...params.InputProps,
            endAdornment: (
              <>
                {loading ? <CircularProgress color="inherit" size={20} /> : null}
                {params.InputProps.endAdornment}
              </>
            ),
          }}
          sx={{
            '& .MuiFilledInput-root': {
              backgroundColor: 'rgb(var(--mui-palette-primary-mainChannel) / 0.04)'
            }
          }}
        />
      )}
    />
  )
}

export default UserSelect
