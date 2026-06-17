'use client'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Paper from '@mui/material/Paper'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import TextField from '@mui/material/TextField'
import Autocomplete from '@mui/material/Autocomplete'
import Chip from '@mui/material/Chip'
import Grid from '@mui/material/Grid'

import { ControlType } from '@/types/risk/enums'
import type { HazardFormState, HazardFormControl } from '../types'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

let _seq = 100
const uid = () => `hcs${++_seq}`

const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '14px',
    transition: 'box-shadow 0.2s, border-color 0.2s',
    '& fieldset': { borderColor: 'divider', borderWidth: '1.5px' },
    '&:hover fieldset': { borderColor: 'primary.light' },
    '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' },
    '&.Mui-focused': { boxShadow: '0 0 0 3px rgba(var(--mui-palette-primary-mainChannel) / 0.12)' }
  },
  '& .MuiInputLabel-root.Mui-focused': { color: 'primary.main' },
  '& .MuiInputLabel-root': { fontSize: '0.875rem' },
  '& .MuiOutlinedInput-input': { fontSize: '0.875rem' }
}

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
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {/* Page heading */}
      <Box sx={{ textAlign: 'center', mb: 1 }}>
        <Box
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 52,
            height: 52,
            borderRadius: '14px',
            bgcolor: 'success.lighter',
            mb: 2
          }}
        >
          <i className='ri-shield-check-line' style={{ fontSize: 26, color: 'var(--mui-palette-success-main)' }} />
        </Box>
        <Typography variant='h5' fontWeight={700} gutterBottom>
          {cs?.title ?? 'Control Measures'}
        </Typography>
        <Typography variant='body1' color='text.secondary' sx={{ maxWidth: 480, mx: 'auto' }}>
          {cs?.subtitle ?? 'Define how this hazard is controlled or mitigated'}
        </Typography>
      </Box>

      {/* Empty state */}
      {form.controls.length === 0 && (
        <Box
          sx={{
            py: 5,
            textAlign: 'center',
            border: '2px dashed',
            borderColor: 'success.light',
            borderRadius: '14px',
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
            border: '1.5px solid',
            borderColor: 'success.light',
            borderLeft: '3px solid',
            borderLeftColor: 'success.main',
            borderRadius: '14px',
            p: 2.5
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
              <Box
                sx={{
                  width: 26,
                  height: 26,
                  borderRadius: '8px',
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
            </Box>
            <PermissionGate permission={PERMISSIONS.HAZARDS.EDIT}>
              <Tooltip title={cs?.removeControl ?? 'Remove'} arrow>
                <IconButton
                  size='small'
                  color='error'
                  onClick={() => removeControl(ctrl._key)}
                  sx={{
                    border: '1px solid',
                    borderColor: 'error.light',
                    bgcolor: 'error.lighter',
                    borderRadius: '8px',
                    '&:hover': { bgcolor: 'error.main', color: '#fff' }
                  }}
                >
                  <i className='ri-delete-bin-line' style={{ fontSize: 15 }} />
                </IconButton>
              </Tooltip>
            </PermissionGate>
          </Box>

          <Grid container spacing={2} sx={{ mb: 2 }}>
            {/* Control type — Autocomplete */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <Autocomplete
                options={CONTROL_TYPES}
                getOptionLabel={o => o.label}
                isOptionEqualToValue={(o, v) => o.value === v.value}
                value={CONTROL_TYPES.find(o => o.value === ctrl.controlType) ?? CONTROL_TYPES[0]}
                onChange={(_, v) => v && updateControl(ctrl._key, { controlType: v.value })}
                disableClearable
                renderOption={(props, o) => {
                  const { key, ...r } = props

                  
return (
                    <Box key={key} component='li' {...r}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <i className={o.icon} style={{ fontSize: 14, opacity: 0.6 }} />
                        <Typography variant='body1'>{o.label}</Typography>
                      </Box>
                    </Box>
                  )
                }}
                renderInput={p => <TextField {...p} label={cs?.controlType ?? 'Control Type'} sx={fieldSx} />}
              />
            </Grid>

            {/* PPE tags */}
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label={cs?.requiredPPE ?? 'Required PPE — press Enter to add'}
                value={ctrl.ppeInput}
                onChange={e => updateControl(ctrl._key, { ppeInput: e.target.value })}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addPPE(ctrl._key, ctrl.ppeInput)
                  }
                }}
                slotProps={{
                  input: {
                    startAdornment: (
                      <i className='ri-hard-hat-line' style={{ marginInlineEnd: 6, fontSize: 14, opacity: 0.45 }} />
                    )
                  }
                }}
                sx={fieldSx}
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
            </Grid>
          </Grid>

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                required
                multiline
                rows={2}
                label={cs?.descriptionEn ?? 'Description (EN)'}
                value={ctrl.description}
                onChange={e => updateControl(ctrl._key, { description: e.target.value })}
                placeholder={cs?.descriptionEnPlaceholder ?? 'Describe the control measure…'}
                sx={fieldSx}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label={cs?.descriptionAr ?? 'Description (AR)'}
                value={ctrl.descriptionAr}
                onChange={e => updateControl(ctrl._key, { descriptionAr: e.target.value })}
                inputProps={{ dir: 'rtl' }}
                sx={fieldSx}
              />
            </Grid>
          </Grid>
        </Paper>
      ))}

      {/* Add button */}
      <PermissionGate permission={PERMISSIONS.CONTROLS.CREATE}>
        <Button
          variant='outlined'
          color='success'
          fullWidth
          startIcon={<i className='ri-add-line' />}
          onClick={addControl}
          sx={{
            py: 1.25,
            borderStyle: 'dashed',
            fontWeight: 600,
            borderRadius: '14px',
            textTransform: 'none',
            '&:hover': { borderStyle: 'solid', bgcolor: 'success.lighter' }
          }}
        >
          {cs?.addControl ?? 'Add Control Measure'}
        </Button>
      </PermissionGate>
    </Box>
  )
}

export default HazardStepControls
