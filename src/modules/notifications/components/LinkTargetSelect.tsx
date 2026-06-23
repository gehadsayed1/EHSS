import { Box, FormControl, FormLabel, Select, MenuItem } from '@mui/material'

import type { LinkTargetOption } from '../constants/notificationLinks'

interface LinkTargetSelectProps {
  value: string
  onChange: (value: string) => void
  options: LinkTargetOption[]
  isAr: boolean
  label?: string
}

const LinkTargetSelect = ({ value, onChange, options, isAr, label }: LinkTargetSelectProps) => (
  <FormControl>
    <FormLabel>{label ?? (isAr ? 'الرابط عند النقر' : 'Click Link')}</FormLabel>
    <Select
      value={value}
      onChange={e => onChange(e.target.value)}
      displayEmpty
      size='small'
    >
      {options.map(opt => (
        <MenuItem key={opt.clickUrl} value={opt.clickUrl}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <i className={`${opt.icon} text-sm`} />
            {isAr ? opt.label.ar : opt.label.en}
          </Box>
        </MenuItem>
      ))}
    </Select>
  </FormControl>
)

export default LinkTargetSelect
