'use client'

import {
  Box,
  Typography,
  Paper,
  Button,
  IconButton,
  Tooltip,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  InputAdornment,
  Divider
} from '@mui/material'
import { ControlType } from '@/types/risk/enums'
import type { HazardFormState, HazardFormControl } from '../types'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'

let _seq = 100
const uid = () => `hcs${++_seq}`

type Props = {
  form: HazardFormState
  patch: (partial: Partial<HazardFormState>) => void
}

const HazardStepControls = ({ form, patch }: Props) => {
  const t = useRiskTranslations()
  const cs = t?.hazard?.controlsStep

  const CONTROL_TYPES = [
    { value: ControlType.Elimination, label: cs?.types?.['0'] ?? 'Elimination', icon: 'ri-delete-bin-line' },
    { value: ControlType.Substitution, label: cs?.types?.['1'] ?? 'Substitution', icon: 'ri-exchange-line' },
    {
      value: ControlType.EngineeringControls,
      label: cs?.types?.['2'] ?? 'Engineering Controls',
      icon: 'ri-settings-3-line'
    },
    {
      value: ControlType.AdministrativeControls,
      label: cs?.types?.['3'] ?? 'Administrative Controls',
      icon: 'ri-file-list-3-line'
    },
    { value: ControlType.PPE, label: cs?.types?.['4'] ?? 'PPE', icon: 'ri-hard-hat-line' }
  ]

  const updateControl = (key: string, partial: Partial<HazardFormControl>) =>
    patch({ controls: form.controls.map(c => (c._key === key ? { ...c, ...partial } : c)) })

  const removeControl = (key: string) => patch({ controls: form.controls.filter(c => c._key !== key) })

  const addControl = () =>
    patch({
      controls: [
        ...form.controls,
        {
          _key: uid(),
          controlType: ControlType.AdministrativeControls,
          description: '',
          descriptionAr: '',
          requiredPPE: [],
          ppeInput: ''
        }
      ]
    })

  const addPPE = (key: string, value: string) => {
    const trimmed = value.trim()
    if (!trimmed) return
    patch({
      controls: form.controls.map(c =>
        c._key === key && !c.requiredPPE.includes(trimmed)
          ? { ...c, requiredPPE: [...c.requiredPPE, trimmed], ppeInput: '' }
          : c
      )
    })
  }

  const removePPE = (key: string, tag: string) =>
    patch({
      controls: form.controls.map(c =>
        c._key === key ? { ...c, requiredPPE: c.requiredPPE.filter(p => p !== tag) } : c
      )
    })

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: 1.5,
            bgcolor: 'success.lighter',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <i className='ri-shield-check-line' style={{ fontSize: 18, color: 'var(--mui-palette-success-main)' }} />
        </Box>
        <Box>
          <Typography variant='subtitle1' fontWeight={700}>
            {cs?.title ?? 'Control Measures'}
          </Typography>
          <Typography variant='caption' color='text.secondary'>
            {cs?.subtitle ?? 'Define how this hazard is controlled or mitigated'}
          </Typography>
        </Box>
        <Chip
          label={form.controls.length}
          size='small'
          color='success'
          variant='tonal'
          sx={{ fontWeight: 700, ml: 'auto' }}
        />
      </Box>

      <Divider />

      {/* Empty state */}
      {form.controls.length === 0 && (
        <Box
          sx={{
            py: 5,
            textAlign: 'center',
            border: '2px dashed',
            borderColor: 'success.light',
            borderRadius: 2,
            bgcolor: 'success.lighter'
          }}
        >
          <i className='ri-shield-line' style={{ fontSize: 40, opacity: 0.25 }} />
          <Typography variant='body2' color='success.dark' fontWeight={600} sx={{ mt: 1.5 }}>
            {cs?.noControlsTitle ?? 'No controls defined yet'}
          </Typography>
          <Typography variant='caption' color='text.secondary' display='block' sx={{ mt: 0.5, mb: 2.5 }}>
            {cs?.noControlsHint ?? 'Go back to link a Risk and auto-suggest controls, or add them manually below.'}
          </Typography>
        </Box>
      )}

      {/* Control cards */}
      {form.controls.map((ctrl, ci) => (
        <Paper
          key={ctrl._key}
          elevation={0}
          sx={{
            border: '1px solid',
            borderColor: 'success.light',
            borderLeft: '3px solid',
            borderLeftColor: 'success.main',
            borderRadius: 2,
            p: 2.5
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
              <Box
                sx={{
                  width: 26,
                  height: 26,
                  borderRadius: '50%',
                  bgcolor: 'success.main',
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.72rem',
                  fontWeight: 700
                }}
              >
                {ci + 1}
              </Box>
              <Typography variant='body2' fontWeight={700} color='success.dark'>
                {(cs?.controlLabel ?? 'Control {n}').replace('{n}', String(ci + 1))}
              </Typography>
              {ctrl.description && (
                <Typography variant='caption' color='text.secondary' noWrap sx={{ maxWidth: 220 }}>
                  — {ctrl.description}
                </Typography>
              )}
            </Box>
            <Tooltip title={cs?.removeControl ?? 'Remove this control'} arrow>
              <IconButton
                size='small'
                color='error'
                onClick={() => removeControl(ctrl._key)}
                sx={{
                  border: '1px solid',
                  borderColor: 'error.light',
                  bgcolor: 'error.lighter',
                  '&:hover': { bgcolor: 'error.main', color: '#fff', borderColor: 'error.main' }
                }}
              >
                <i className='ri-delete-bin-line' style={{ fontSize: 15 }} />
              </IconButton>
            </Tooltip>
          </Box>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2, mb: 2 }}>
            <FormControl size='small' fullWidth>
              <InputLabel>{cs?.controlType ?? 'Control Type'}</InputLabel>
              <Select
                label={cs?.controlType ?? 'Control Type'}
                value={ctrl.controlType}
                onChange={e => updateControl(ctrl._key, { controlType: Number(e.target.value) })}
              >
                {CONTROL_TYPES.map(o => (
                  <MenuItem key={o.value} value={o.value}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <i className={o.icon} style={{ fontSize: 14, opacity: 0.6 }} />
                      {o.label}
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Box>
              <TextField
                label={cs?.requiredPPE ?? 'Required PPE — press Enter to add'}
                size='small'
                fullWidth
                value={ctrl.ppeInput}
                onChange={e => updateControl(ctrl._key, { ppeInput: e.target.value })}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addPPE(ctrl._key, ctrl.ppeInput)
                  }
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position='start'>
                      <i className='ri-hard-hat-line' style={{ fontSize: 14, opacity: 0.45 }} />
                    </InputAdornment>
                  )
                }}
              />
              {ctrl.requiredPPE.length > 0 && (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 1 }}>
                  {ctrl.requiredPPE.map(tag => (
                    <Chip
                      key={tag}
                      label={tag}
                      size='small'
                      variant='tonal'
                      onDelete={() => removePPE(ctrl._key, tag)}
                      sx={{ fontSize: '0.7rem' }}
                    />
                  ))}
                </Box>
              )}
            </Box>
          </Box>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
            <TextField
              label={cs?.descriptionEn ?? 'Description (EN)'}
              size='small'
              required
              multiline
              minRows={2}
              fullWidth
              value={ctrl.description}
              onChange={e => updateControl(ctrl._key, { description: e.target.value })}
              placeholder={cs?.descriptionEnPlaceholder ?? 'Describe the control measure…'}
            />
            <TextField
              label={cs?.descriptionAr ?? 'Description (AR)'}
              size='small'
              multiline
              minRows={2}
              fullWidth
              value={ctrl.descriptionAr}
              onChange={e => updateControl(ctrl._key, { descriptionAr: e.target.value })}
              inputProps={{ dir: 'rtl' }}
              placeholder='وصف إجراء التحكم'
            />
          </Box>
        </Paper>
      ))}

      {/* Add button */}
      <Button
        variant='outlined'
        color='success'
        startIcon={<i className='ri-add-line' />}
        onClick={addControl}
        fullWidth
        sx={{
          py: 1.25,
          borderStyle: 'dashed',
          fontWeight: 600,
          borderRadius: 1.5,
          '&:hover': { borderStyle: 'solid', bgcolor: 'success.lighter' }
        }}
      >
        {cs?.addControl ?? 'Add Control Measure'}
      </Button>
    </Box>
  )
}

export default HazardStepControls
