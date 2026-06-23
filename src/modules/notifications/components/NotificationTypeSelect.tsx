import { Box, FormControl, FormLabel, FormHelperText, Select, MenuItem } from '@mui/material'

interface NotificationTypeOption {
  value: string
  en: string
  ar: string
  color: string
  icon: string
}

interface NotificationTypeSelectProps {
  value: string
  onChange: (value: string) => void
  options: NotificationTypeOption[]
  isAr: boolean
  label?: string
  helperText?: string
}

const NotificationTypeSelect = ({ value, onChange, options, isAr, label, helperText }: NotificationTypeSelectProps) => (
  <FormControl size='small'>
    <FormLabel>{label ?? (isAr ? 'نوع التنبيه' : 'Notification Type')}</FormLabel>
    <Select
      value={value}
      onChange={e => onChange(e.target.value)}
      displayEmpty
    >
      <MenuItem value=''>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, color: 'text.disabled' }}>
          <i className='ri-notification-3-line text-sm' />
          {isAr ? 'اختر النوع' : 'Select type'}
        </Box>
      </MenuItem>
      {options.map(opt => (
        <MenuItem key={opt.value} value={opt.value}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <i className={`${opt.icon} text-sm`} style={{ color: opt.color }} />
            {isAr ? opt.ar : opt.en}
          </Box>
        </MenuItem>
      ))}
    </Select>
    {helperText && <FormHelperText>{helperText}</FormHelperText>}
  </FormControl>
)

export default NotificationTypeSelect
