'use client'

/**
 * AuditLogFilters — fully controlled filter bar.
 *
 * Presentational only — owns zero state.
 * All values and callbacks come from the container via props.
 */

import { Box, TextField, IconButton, Tooltip, InputAdornment, Typography, Chip, Button, MenuItem } from '@mui/material'

import type { AuditLogFilters as FiltersType } from '../types/auditLog.types'
import { EMPTY_FILTERS } from '../types/auditLog.types'
import { useAuditLogTranslations } from '../hooks/useAuditLogTranslations'

// ─── Shared input height ──────────────────────────────────────────────────────
const INPUT_HEIGHT = 40

const fieldSx = (active: boolean) => ({
  '& .MuiOutlinedInput-root': {
    height: INPUT_HEIGHT,
    overflow: 'hidden',
    borderRadius: '10px',
    bgcolor: active ? 'primary.lighter' : 'transparent',
    '& fieldset': {
      borderColor: active ? 'primary.light' : 'divider',
      borderWidth: active ? '2px' : '1.5px'
    },
    '&:hover fieldset': { borderColor: 'primary.light' },
    '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' }
  },
  '& .MuiOutlinedInput-input': { fontSize: '0.875rem', py: 0 }
})

type Props = {
  filters: FiltersType
  totalRows: number
  loading: boolean
  onFiltersChange: (f: FiltersType) => void
  onRefresh: () => void
}

const AuditLogFilters = ({ filters, totalRows, loading, onFiltersChange, onRefresh }: Props) => {
  const t = useAuditLogTranslations()
  const activeCount = Object.entries(filters).filter(([, v]) => !!v).length
  const set = (key: keyof FiltersType, value: string) => onFiltersChange({ ...filters, [key]: value })

  return (
    <Box
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: '14px',
        bgcolor: 'background.paper',
        overflow: 'hidden'
      }}
    >
      {/* ── Header bar ── */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 2.5,
          py: 1.25,
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: 'action.hover'
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <i className='ri-filter-3-line' style={{ fontSize: 15, opacity: 0.6 }} />
          <Typography
            variant='caption'
            fontWeight={700}
            color='text.secondary'
            sx={{ textTransform: 'uppercase', letterSpacing: 0.6 }}
          >
            {t.filters.title}
          </Typography>
          {activeCount > 0 && (
            <Chip
              label={activeCount}
              size='small'
              color='primary'
              sx={{ height: 18, fontSize: '0.7rem', fontWeight: 700, '& .MuiChip-label': { px: 0.75 } }}
            />
          )}
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {!loading && (
            <Typography variant='caption' color='text.disabled' sx={{ whiteSpace: 'nowrap' }}>
              {totalRows.toLocaleString()} {totalRows !== 1 ? t.filters.results : t.filters.result}
            </Typography>
          )}
          {activeCount > 0 && (
            <Button
              size='small'
              variant='text'
              onClick={() => onFiltersChange(EMPTY_FILTERS)}
              sx={{
                fontSize: '0.75rem',
                color: 'error.main',
                py: 0.25,
                px: 1,
                minWidth: 0,
                borderRadius: '6px',
                '&:hover': { bgcolor: 'error.lighter' }
              }}
            >
              {t.filters.clearAll}
            </Button>
          )}
          <Tooltip title={t.filters.refresh}>
            <IconButton
              onClick={onRefresh}
              size='small'
              sx={{
                color: 'text.secondary',
                borderRadius: '8px',
                width: 28,
                height: 28,
                '&:hover': { bgcolor: 'action.selected', color: 'primary.main' }
              }}
            >
              <i className='ri-refresh-line' style={{ fontSize: 15 }} />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* ── Filter fields ── */}
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', px: 2.5, py: 2 }}>
        {/* Search */}
        <Box sx={{ flex: 1, minWidth: 200 }}>
          <Typography variant='caption' fontWeight={600} color='text.secondary' sx={{ display: 'block', mb: 0.75 }}>
            {t.filters.search}
          </Typography>
          <TextField
            size='small'
            fullWidth
            placeholder={t.filters.searchPlaceholder}
            value={filters.searchTerm}
            onChange={e => set('searchTerm', e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position='start'>
                  <i className='ri-search-line' style={{ fontSize: 15, opacity: 0.45 }} />
                </InputAdornment>
              ),
              endAdornment: filters.searchTerm ? (
                <InputAdornment position='end'>
                  <IconButton size='small' onClick={() => set('searchTerm', '')} edge='end' sx={{ p: 0.25 }}>
                    <i className='ri-close-line' style={{ fontSize: 14 }} />
                  </IconButton>
                </InputAdornment>
              ) : undefined
            }}
            sx={fieldSx(!!filters.searchTerm)}
          />
        </Box>

        {/* User ID */}
        <Box sx={{ minWidth: 180 }}>
          <Typography variant='caption' fontWeight={600} color='text.secondary' sx={{ display: 'block', mb: 0.75 }}>
            {t.filters.userId}
          </Typography>
          <TextField
            size='small'
            fullWidth
            placeholder={t.filters.userIdPlaceholder}
            value={filters.userId}
            onChange={e => set('userId', e.target.value)}
            InputProps={{
              endAdornment: filters.userId ? (
                <InputAdornment position='end'>
                  <IconButton size='small' onClick={() => set('userId', '')} edge='end' sx={{ p: 0.25 }}>
                    <i className='ri-close-line' style={{ fontSize: 14 }} />
                  </IconButton>
                </InputAdornment>
              ) : undefined
            }}
            sx={fieldSx(!!filters.userId)}
          />
        </Box>

        {/* Entity Name */}
        <Box sx={{ minWidth: 180 }}>
          <Typography variant='caption' fontWeight={600} color='text.secondary' sx={{ display: 'block', mb: 0.75 }}>
            {t.filters.entity}
          </Typography>
          <TextField
            size='small'
            fullWidth
            placeholder={t.filters.entityPlaceholder}
            value={filters.entityName}
            onChange={e => set('entityName', e.target.value)}
            InputProps={{
              endAdornment: filters.entityName ? (
                <InputAdornment position='end'>
                  <IconButton size='small' onClick={() => set('entityName', '')} edge='end' sx={{ p: 0.25 }}>
                    <i className='ri-close-line' style={{ fontSize: 14 }} />
                  </IconButton>
                </InputAdornment>
              ) : undefined
            }}
            sx={fieldSx(!!filters.entityName)}
          />
        </Box>

        {/* Date range — From / To */}
        <Box sx={{ minWidth: 160 }}>
          <Typography variant='caption' fontWeight={600} color='text.secondary' sx={{ display: 'block', mb: 0.75 }}>
            {t.filters.from}
          </Typography>
          <TextField
            size='small'
            type='date'
            value={filters.from ? filters.from.slice(0, 10) : ''}
            onChange={e => set('from', e.target.value ? new Date(e.target.value).toISOString() : '')}
            InputLabelProps={{ shrink: true }}
            sx={fieldSx(!!filters.from)}
          />
        </Box>

        <Box sx={{ minWidth: 160 }}>
          <Typography variant='caption' fontWeight={600} color='text.secondary' sx={{ display: 'block', mb: 0.75 }}>
            {t.filters.to}
          </Typography>
          <TextField
            size='small'
            type='date'
            value={filters.to ? filters.to.slice(0, 10) : ''}
            onChange={e => set('to', e.target.value ? new Date(e.target.value).toISOString() : '')}
            InputLabelProps={{ shrink: true }}
            sx={fieldSx(!!filters.to)}
          />
        </Box>

        {/* Status filter */}
        <Box sx={{ minWidth: 160 }}>
          <Typography variant='caption' fontWeight={600} color='text.secondary' sx={{ display: 'block', mb: 0.75 }}>
            {t.filters.status}
          </Typography>
          <TextField
            select
            size='small'
            fullWidth
            value={filters.isSuccess || ''}
            onChange={e => set('isSuccess', e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position='start'>
                  <i className='ri-checkbox-circle-line' style={{ fontSize: 15, opacity: 0.45 }} />
                </InputAdornment>
              )
            }}
            sx={fieldSx(!!filters.isSuccess)}
          >
            <MenuItem value=''>{t.filters.statusAll}</MenuItem>
            <MenuItem value='true'>{t.filters.statusSuccess}</MenuItem>
            <MenuItem value='false'>{t.filters.statusFailed}</MenuItem>
          </TextField>
        </Box>
      </Box>

      {/* ── Active filter chips ── */}
      {activeCount > 0 && (
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', px: 2.5, pb: 1.5, pt: 0 }}>
          {filters.searchTerm && (
            <Chip
              size='small'
              label={`${t.filters.chips.search}: "${filters.searchTerm}"`}
              onDelete={() => set('searchTerm', '')}
              color='primary'
              variant='outlined'
              sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
            />
          )}
          {filters.userId && (
            <Chip
              size='small'
              label={`${t.filters.chips.user}: ${filters.userId}`}
              onDelete={() => set('userId', '')}
              color='primary'
              variant='outlined'
              sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
            />
          )}
          {filters.entityName && (
            <Chip
              size='small'
              label={`${t.filters.chips.entity}: ${filters.entityName}`}
              onDelete={() => set('entityName', '')}
              color='primary'
              variant='outlined'
              sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
            />
          )}
          {filters.from && (
            <Chip
              size='small'
              label={`${t.filters.chips.from}: ${new Date(filters.from).toLocaleDateString()}`}
              onDelete={() => set('from', '')}
              color='primary'
              variant='outlined'
              sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
            />
          )}
          {filters.to && (
            <Chip
              size='small'
              label={`${t.filters.chips.to}: ${new Date(filters.to).toLocaleDateString()}`}
              onDelete={() => set('to', '')}
              color='primary'
              variant='outlined'
              sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
            />
          )}
          {filters.isSuccess && (
            <Chip
              size='small'
              label={`${t.filters.chips.status}: ${filters.isSuccess === 'true' ? t.filters.statusSuccess : t.filters.statusFailed}`}
              onDelete={() => set('isSuccess', '')}
              color='primary'
              variant='outlined'
              sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
            />
          )}
        </Box>
      )}
    </Box>
  )
}

export default AuditLogFilters
