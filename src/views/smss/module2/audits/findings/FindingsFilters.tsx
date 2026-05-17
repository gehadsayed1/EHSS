'use client'

import { Box, TextField, Button, IconButton, Typography, Chip, alpha, useTheme, MenuItem } from '@mui/material'
import { Search, X } from 'lucide-react'

import { useAuditTranslations } from '@/hooks/useAuditTranslations'
import UserAutocomplete from '@/components/ssmsComponents/UserAutocomplete'

const INPUT_HEIGHT = 40

const makeFieldSx = (active: boolean) => ({
  '& .MuiOutlinedInput-root': {
    height: INPUT_HEIGHT,
    overflow: 'hidden',
    borderRadius: '10px',
    transition: 'box-shadow 0.2s, border-color 0.2s',
    bgcolor: active ? 'primary.lighter' : 'transparent',
    '& fieldset': {
      borderColor: active ? 'primary.light' : 'divider',
      borderWidth: active ? '2px' : '1.5px'
    },
    '&:hover fieldset': { borderColor: 'primary.light' },
    '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' },
    '&.Mui-focused': { boxShadow: '0 0 0 3px rgba(var(--mui-palette-primary-mainChannel) / 0.10)' }
  },
  '& .MuiOutlinedInput-input': { fontSize: '0.875rem', py: 0 },
  '& .MuiAutocomplete-endAdornment': { top: '50%', transform: 'translateY(-50%)' }
})

interface FindingsFiltersProps {
  searchTerm: string
  statusFilter: string
  assigneeId: string
  onSearchChange: (val: string) => void
  onStatusChange: (val: string) => void
  onAssigneeChange: (val: string) => void
  onClearFilters: () => void
}

const FindingsFilters = ({
  searchTerm,
  statusFilter,
  assigneeId,
  onSearchChange,
  onStatusChange,
  onAssigneeChange,
  onClearFilters
}: FindingsFiltersProps) => {
  const t = useAuditTranslations()
  const theme = useTheme()
  const isAr = theme.direction === 'rtl'

  const hasActiveFilters = !!(statusFilter || assigneeId || searchTerm)
  const activeFilterCount = (statusFilter !== '' ? 1 : 0) + (assigneeId !== '' ? 1 : 0) + (searchTerm ? 1 : 0)

  const statusOptions = [
    { value: '', label: isAr ? 'الكل' : 'All' },
    { value: '1', label: t?.shared?.status?.open || (isAr ? 'مفتوح' : 'Open') },
    { value: '2', label: t?.shared?.status?.inProgress || (isAr ? 'قيد التنفيذ' : 'In Progress') },
    { value: '3', label: t?.shared?.status?.scheduled || (isAr ? 'مجدول' : 'Scheduled') },
    { value: '4', label: t?.shared?.status?.completed || (isAr ? 'مكتمل' : 'Completed') },
    { value: '5', label: t?.shared?.status?.closed || (isAr ? 'مغلق' : 'Closed') },
    { value: '6', label: t?.shared?.status?.cancelled || (isAr ? 'ملغي' : 'Cancelled') }
  ]

  return (
    <Box
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: '16px',
        bgcolor: 'background.paper',
        overflow: 'hidden',
        boxShadow: `0 2px 12px ${alpha(theme.palette.common.black, 0.04)}`,
        mb: 4
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 4,
          py: 2,
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: alpha(theme.palette.action.hover, 0.4)
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 28,
              height: 28,
              borderRadius: '8px',
              bgcolor: alpha(theme.palette.primary.main, 0.1),
              color: 'primary.main'
            }}
          >
            <i className='ri-filter-3-line' style={{ fontSize: 16 }} />
          </Box>
          <Typography variant='body2' fontWeight={700} color='text.primary'>
            {isAr ? 'الفلاتر' : 'Filters'}
          </Typography>
          {activeFilterCount > 0 && (
            <Chip
              label={activeFilterCount}
              size='small'
              color='primary'
              sx={{
                height: 20,
                fontSize: '0.75rem',
                fontWeight: 700,
                '& .MuiChip-label': { px: 1 }
              }}
            />
          )}
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {hasActiveFilters && (
            <Button
              size='small'
              variant='outlined'
              color='error'
              onClick={onClearFilters}
              startIcon={<X size={16} />}
              sx={{ borderRadius: '8px', fontWeight: 600 }}
            >
              {isAr ? 'مسح الكل' : 'Clear All'}
            </Button>
          )}
        </Box>
      </Box>

      <Box
        sx={{
          display: 'flex',
          gap: 2.5,
          alignItems: 'center',
          px: 4,
          py: 4,
          flexWrap: 'wrap'
        }}
      >
        {/* Search Input */}
        <Box sx={{ flex: '0 0 280px' }}>
          <Typography
            variant='caption'
            fontWeight={700}
            color='text.secondary'
            sx={{ display: 'block', mb: 1, ml: 0.5 }}
          >
            {isAr ? 'بحث' : 'Search'}
          </Typography>
          <TextField
            fullWidth
            size='small'
            placeholder={t?.common?.search || (isAr ? 'ابحث عن ملاحظة...' : 'Search findings...')}
            value={searchTerm}
            onChange={e => onSearchChange(e.target.value)}
            InputProps={{
              startAdornment: (
                <Box component='span' sx={{ mr: 1, display: 'flex', alignItems: 'center', opacity: 0.5 }}>
                  <Search size={18} />
                </Box>
              ),
              endAdornment: searchTerm ? (
                <IconButton size='small' onClick={() => onSearchChange('')} edge='end' sx={{ p: 0.5 }}>
                  <X size={16} />
                </IconButton>
              ) : undefined
            }}
            sx={makeFieldSx(!!searchTerm)}
          />
        </Box>

        {/* Status Dropdown */}
        <Box sx={{ flex: '0 0 180px' }}>
          <Typography
            variant='caption'
            fontWeight={700}
            color='text.secondary'
            sx={{ display: 'block', mb: 1, ml: 0.5 }}
          >
            {t?.runtimeFindings?.columnStatus || (isAr ? 'الحالة' : 'Status')}
          </Typography>
          <TextField
            select
            fullWidth
            size='small'
            value={statusFilter}
            onChange={e => onStatusChange(e.target.value)}
            sx={makeFieldSx(statusFilter !== '')}
          >
            {statusOptions.map(opt => (
              <MenuItem key={opt.value} value={opt.value}>
                {opt.label}
              </MenuItem>
            ))}
          </TextField>
        </Box>

        {/* Assignee Selection */}
        <Box sx={{ flex: '0 0 200px' }}>
          <Typography
            variant='caption'
            fontWeight={700}
            color='text.secondary'
            sx={{ display: 'block', mb: 1, ml: 0.5 }}
          >
            {isAr ? 'المسؤول' : 'Assignee'}
          </Typography>
          <UserAutocomplete
            label=''
            value={assigneeId}
            onChange={onAssigneeChange}
            sx={makeFieldSx(assigneeId !== '')}
            hideAddButton
          />
        </Box>
      </Box>
    </Box>
  )
}

export default FindingsFilters
