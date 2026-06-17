'use client'

import { useState, useEffect, useRef } from 'react'

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  Button,
  TextField,
  Chip,
  CircularProgress,
  Autocomplete
} from '@mui/material'

import { getRiskLookup } from '@/services/riskLookupCache'
import type { RiskListItemDTO } from '@/services/riskService'
import type { ControlItem } from '@/services/controlService'
import { invalidateControlsCache } from '@/services/controlService'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { linkControlAction } from '@/server/actions/controlActions'

type Props = {
  open: boolean
  control: ControlItem | null
  onClose: () => void
  onLinked: (updated: ControlItem) => void
  onError: (msg: string) => void
}

const LinkControlToRiskDialog = ({ open, control, onClose, onLinked, onError }: Props) => {
  const t = useRiskTranslations()
  const l = t?.controls?.list ?? {}

  const [risks, setRisks] = useState<RiskListItemDTO[]>([])
  const [risksLoading, setRisksLoading] = useState(false)
  const [selectedRisk, setSelectedRisk] = useState<RiskListItemDTO | null>(null)
  const [linking, setLinking] = useState(false)
  const loaded = useRef(false)

  // Load risks once when dialog opens — uses shared cache, no duplicate fetch
  useEffect(() => {
    if (!open || loaded.current) return
    setRisksLoading(true)
    getRiskLookup()
      .then(items => {
        setRisks(items)
        loaded.current = true
      })
      .catch(() => {})
      .finally(() => setRisksLoading(false))
  }, [open])

  // Reset selection when dialog opens for a new control
  useEffect(() => {
    if (open) setSelectedRisk(null)
  }, [open, control?.id])

  const handleLink = async () => {
    if (!control || !selectedRisk) return
    setLinking(true)

    try {
      const result = await linkControlAction(control, selectedRisk.id)

      if (!result.success || !result.data) throw new Error(result.error ?? 'Failed to link control')
      invalidateControlsCache()
      onLinked({
        ...result.data,
        riskRegisterId: selectedRisk.id,
        riskNumber: result.data.riskNumber ?? selectedRisk.riskNumber,
        riskTitle: result.data.riskTitle ?? selectedRisk.title
      })
      onClose()
    } catch {
      onError(l.linkRiskFailed ?? 'Failed to link control to risk.')
    } finally {
      setLinking(false)
    }
  }

  return (
    <Dialog
      open={open}
      onClose={linking ? undefined : onClose}
      maxWidth='sm'
      fullWidth
      PaperProps={{ sx: { borderRadius: 2 } }}
    >
      {/* Header */}
      <DialogTitle sx={{ px: 3, py: 2.5, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: 1.5,
              bgcolor: 'info.lighter',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            <i className='ri-links-line' style={{ fontSize: 18, color: 'var(--mui-palette-info-main)' }} />
          </Box>
          <Box>
            <Typography variant='h6' fontWeight={700}>
              {l.linkRiskTitle ?? 'Link Control to Risk'}
            </Typography>
            <Typography variant='caption' color='text.secondary'>
              {l.linkRiskSubtitle ?? 'Select a risk register record to link this control to'}
            </Typography>
          </Box>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ px: 3, py: 3 }}>
        {/* Control summary */}
        {control && (
          <Box
            sx={{
              mb: 3,
              p: 2,
              bgcolor: 'action.hover',
              borderRadius: 1.5,
              border: '1px solid',
              borderColor: 'divider'
            }}
          >
            <Typography
              variant='caption'
              color='text.secondary'
              display='block'
              sx={{ mb: 0.5, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}
            >
              {t?.controls?.columns?.control ?? 'Control'}
            </Typography>
            {control.controlNumber && (
              <Typography
                variant='caption'
                color='primary.main'
                fontWeight={700}
                sx={{ fontFamily: 'monospace', display: 'block', mb: 0.25 }}
              >
                {control.controlNumber}
              </Typography>
            )}
            <Typography variant='body2' fontWeight={600}>
              {control.description}
            </Typography>
            {control.descriptionAr && (
              <Typography variant='caption' color='text.secondary' dir='rtl' display='block' sx={{ mt: 0.25 }}>
                {control.descriptionAr}
              </Typography>
            )}
          </Box>
        )}

        {/* Risk selector */}
        <Autocomplete
          options={risks}
          loading={risksLoading}
          getOptionLabel={r => `${r.riskNumber} — ${r.title}`}
          isOptionEqualToValue={(o, v) => o.id === v.id}
          value={selectedRisk}
          onChange={(_, v) => setSelectedRisk(v)}
          renderOption={(props, r) => {
            const { key, ...rest } = props

            
return (
              <Box key={key} component='li' {...rest}>
                <Box sx={{ py: 0.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.25 }}>
                    <Chip
                      label={r.riskNumber}
                      size='small'
                      color='primary'
                      variant='outlined'
                      sx={{ fontFamily: 'monospace', fontSize: '0.68rem', height: 20 }}
                    />
                    <Typography variant='body2' fontWeight={600} noWrap>
                      {r.title}
                    </Typography>
                  </Box>
                  {r.titleAr && (
                    <Typography variant='caption' color='text.secondary' dir='rtl' display='block' noWrap>
                      {r.titleAr}
                    </Typography>
                  )}
                  {r.departmentName && (
                    <Typography variant='caption' color='text.disabled' display='block'>
                      {r.departmentName}
                    </Typography>
                  )}
                </Box>
              </Box>
            )
          }}
          renderInput={p => (
            <TextField
              {...p}
              label={l.linkRiskTitle ?? 'Risk Register'}
              size='small'
              placeholder={l.linkRiskSearchPlaceholder ?? 'Search by risk number or title…'}
              InputProps={{
                ...p.InputProps,
                startAdornment: (
                  <Box component='span' sx={{ display: 'flex', alignItems: 'center', mr: 0.5 }}>
                    <i className='ri-file-list-3-line' style={{ fontSize: 15, opacity: 0.45 }} />
                  </Box>
                ),
                endAdornment: (
                  <>
                    {risksLoading && <CircularProgress size={14} />}
                    {p.InputProps.endAdornment}
                  </>
                )
              }}
            />
          )}
        />

        {/* Selected risk preview */}
        {selectedRisk && (
          <Box
            sx={{
              mt: 2,
              p: 2,
              bgcolor: 'info.lighter',
              borderRadius: 1.5,
              border: '1px solid',
              borderColor: 'info.light'
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
              <i className='ri-links-line' style={{ fontSize: 14, color: 'var(--mui-palette-info-main)' }} />
              <Chip
                label={selectedRisk.riskNumber}
                size='small'
                color='info'
                variant='tonal'
                sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.72rem' }}
              />
              {selectedRisk.statusName && (
                <Chip label={selectedRisk.statusName} size='small' variant='outlined' sx={{ fontSize: '0.68rem' }} />
              )}
            </Box>
            <Typography variant='body2' fontWeight={600}>
              {selectedRisk.title}
            </Typography>
            {selectedRisk.titleAr && (
              <Typography variant='caption' color='text.secondary' dir='rtl' display='block' sx={{ mt: 0.25 }}>
                {selectedRisk.titleAr}
              </Typography>
            )}
            {selectedRisk.departmentName && (
              <Typography variant='caption' color='text.disabled' display='block' sx={{ mt: 0.5 }}>
                <i className='ri-building-line' style={{ marginRight: 4, fontSize: 12 }} />
                {selectedRisk.departmentName}
              </Typography>
            )}
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: 'divider', gap: 1 }}>
        <Button variant='outlined' onClick={onClose} disabled={linking} sx={{ textTransform: 'none' }}>
          {l.linkRiskCancel ?? 'Cancel'}
        </Button>
        <PermissionGate permission={PERMISSIONS.CONTROLS.EDIT}>
          <Button
            variant='contained'
            color='info'
            onClick={handleLink}
            disabled={!selectedRisk || linking}
            startIcon={linking ? <CircularProgress size={15} color='inherit' /> : <i className='ri-links-line' />}
            sx={{ textTransform: 'none', minWidth: 130 }}
          >
            {linking ? (l.linkRiskLinking ?? 'Linking…') : (l.linkRiskButton ?? 'Link Risk')}
          </Button>
        </PermissionGate>
      </DialogActions>
    </Dialog>
  )
}

export default LinkControlToRiskDialog
