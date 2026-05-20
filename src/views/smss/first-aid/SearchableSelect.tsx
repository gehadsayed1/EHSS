'use client'

import Autocomplete from '@mui/material/Autocomplete'
import type { FilterOptionsState } from '@mui/material'
import TextField from '@mui/material/TextField'

export type SelectOption = { value: string; label: string }

type Props = {
  options: SelectOption[]
  value: string
  onChange: (value: string) => void

  /** Called with the full option when selection changes — useful for side-effects like setting a related field */
  onSelect?: (option: SelectOption | null) => void
  label: string
  error?: boolean
  helperText?: string
  size?: 'small' | 'medium'
  fullWidth?: boolean
  disabled?: boolean
  placeholder?: string
}

/**
 * Custom filter: simple case-insensitive substring match without any Unicode
 * normalization — avoids MUI's default `ignoreAccents` behaviour that can
 * cause Arabic characters to decompose and produce false matches (e.g. typing
 * "om" matching "أحمد" due to NFD decomposition side-effects).
 */
const filterOptions = (options: SelectOption[], { inputValue }: FilterOptionsState<SelectOption>): SelectOption[] => {
  const input = inputValue.trim().toLowerCase()

  if (!input) return options

  return options.filter(option => option.label.toLowerCase().includes(input))
}

const SearchableSelect = ({
  options,
  value,
  onChange,
  onSelect,
  label,
  error,
  helperText,
  size,
  fullWidth = true,
  disabled,
  placeholder
}: Props) => {
  const selected = options.find(o => o.value === value) ?? null

  return (
    <Autocomplete
      options={options}
      value={selected}
      filterOptions={filterOptions}
      onChange={(_, option) => {
        onChange(option?.value ?? '')
        onSelect?.(option)
      }}
      getOptionLabel={option => option.label}
      isOptionEqualToValue={(option, val) => option.value === val.value}
      disabled={disabled}
      fullWidth={fullWidth}
      noOptionsText='—'
      renderOption={(props, option, state) => (
        <li {...props} key={`${state.index}-${option.value}`}>
          {option.label}
        </li>
      )}
      renderInput={params => (
        <TextField
          {...params}
          label={label}
          error={error}
          helperText={helperText}
          size={size}
          placeholder={placeholder}
        />
      )}
    />
  )
}

export default SearchableSelect
