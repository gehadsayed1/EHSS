'use client'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import Chip from '@mui/material/Chip'
import Autocomplete from '@mui/material/Autocomplete'

import type { FormStep, FormControl as FormControlType } from '../JSAForm'
import type { RiskDict } from '@/hooks/useRiskTranslations'

type ControlTypeOption = { value: number; label: string; icon?: string; color?: string; descKey?: string }

type Props = {
  f: RiskDict['jsa']['form']
  steps: FormStep[]
  controlTypeOptions: ControlTypeOption[]
  cardSx: object
  hdr: (bg: string) => object
  onAddControl: (stepKey: string, hazardKey: string) => void
  onRemoveControl: (stepKey: string, hazardKey: string, ctrlKey: string) => void
  onUpdateControl: (stepKey: string, hazardKey: string, ctrlKey: string, patch: Partial<FormControlType>) => void
  onAddPPETag: (stepKey: string, hazardKey: string, ctrlKey: string, value: string) => void
  onRemovePPETag: (stepKey: string, hazardKey: string, ctrlKey: string, tag: string) => void
}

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

// Section Header Component
const SectionHeader = ({ icon, color, title, subtitle }: { icon: string; color: string; title: string; subtitle: string }) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      gap: 2,
      mb: 3,
      pb: 2,
      borderBottom: '1.5px solid',
      borderColor: 'divider'
    }}
  >
    <Box
      sx={{
        width: 40,
        height: 40,
        borderRadius: '14px',
        background: `linear-gradient(135deg, var(--mui-palette-${color}-light), var(--mui-palette-${color}-dark))`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        boxShadow: `0 4px 12px rgba(var(--mui-palette-${color}-mainChannel) / 0.35)`
      }}
    >
      <i className={icon} style={{ fontSize: 18, color: 'white' }} />
    </Box>
    <Box>
      <Typography variant='h6' fontWeight={700} color='text.primary' sx={{ lineHeight: 1.2 }}>
        {title}
      </Typography>
      <Typography variant='body2' color='text.secondary' sx={{ mt: 0.25 }}>
        {subtitle}
      </Typography>
    </Box>
  </Box>
)

// Control Type Meta Pattern
const CONTROL_TYPE_META: Record<string, { icon: string; color: string; descKey: string }> = {
  '0': { icon: 'ri-delete-bin-line', color: 'error', descKey: 'eliminationDesc' },
  '1': { icon: 'ri-refresh-line', color: 'warning', descKey: 'substitutionDesc' },
  '2': { icon: 'ri-settings-3-line', color: 'info', descKey: 'engineeringDesc' },
  '3': { icon: 'ri-file-list-3-line', color: 'primary', descKey: 'administrativeDesc' },
  '4': { icon: 'ri-hard-hat-line', color: 'success', descKey: 'ppeDesc' }
}

const JSAFormControls = ({
  f,
  steps,
  controlTypeOptions,
  onAddControl,
  onRemoveControl,
  onUpdateControl,
  onAddPPETag,
  onRemovePPETag
}: Props) => {
  // Enhanced control type options with icons and descriptions
  const enhancedControlTypeOptions = controlTypeOptions.map(option => ({
    ...option,
    icon: CONTROL_TYPE_META[option.value.toString()]?.icon || 'ri-shield-line',
    color: CONTROL_TYPE_META[option.value.toString()]?.color || 'primary',
    descKey: CONTROL_TYPE_META[option.value.toString()]?.descKey
  }))

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {/* Page-level centered heading with success color */}
      <Box sx={{ textAlign: 'center', mb: 2 }}>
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
          {f.controls ?? 'Controls'}
        </Typography>
        <Typography variant='body1' color='text.secondary' sx={{ maxWidth: 480, mx: 'auto' }}>
          {f.controlsDesc ?? 'Add control measures and PPE requirements per hazard'}
        </Typography>
      </Box>

    {steps.length === 0 && (
      <Box
        sx={{
          py: 5,
          textAlign: 'center',
          border: '2px dashed',
          borderColor: 'divider',
          borderRadius: '14px',
          bgcolor: 'action.hover'
        }}
      >
        <i className='ri-list-ordered' style={{ fontSize: 32, opacity: 0.25 }} />
        <Typography variant='body2' color='text.disabled' sx={{ mt: 1 }}>
          {f.noStepsDefined}
        </Typography>
      </Box>
    )}

    {steps.map((step, si) => {
      const hazardCount = step.hazards.length

      
return (
      <Paper
        key={step._key}
        elevation={0}
        sx={{ border: '1.5px solid', borderColor: 'divider', borderRadius: '14px', overflow: 'hidden' }}
      >
        {/* Step header with SectionHeader */}
        <SectionHeader
          icon="ri-list-ordered"
          color="primary"
          title={step.description || f.stepLabel?.replace('{n}', String(si + 1))}
          subtitle={`${hazardCount} ${f.hazards ?? 'hazards'} identified`}
        />
        <Box
          sx={{
            px: 2.5,
            py: 1.5,
            bgcolor: 'action.hover',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid',
            borderColor: 'divider'
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                width: 28,
                height: 28,
                borderRadius: '10px',
                background:
                  'linear-gradient(135deg, var(--mui-palette-primary-light), var(--mui-palette-primary-dark))',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.75rem',
                fontWeight: 700,
                boxShadow: '0 2px 6px rgba(var(--mui-palette-primary-mainChannel) / 0.3)'
              }}
            >
              {si + 1}
            </Box>
            <Box>
              <Typography variant='body2' fontWeight={700}>
                {step.description || f.stepLabel?.replace('{n}', String(si + 1))}
              </Typography>
              {step.descriptionAr && (
                <Typography variant='caption' color='text.secondary' dir='rtl' display='block'>
                  {step.descriptionAr}
                </Typography>
              )}
            </Box>
          </Box>
          <Chip
            label={`${step.hazards.length} ${f.hazards ?? 'hazards'}`}
            size='small'
            color='warning'
            variant='tonal'
            icon={<i className='ri-alert-line' style={{ fontSize: 11, marginLeft: 6 }} />}
            sx={{ fontSize: '0.7rem', fontWeight: 600 }}
          />
        </Box>

        {step.hazards.length === 0 ? (
          <Box
            sx={{
              p: 3,
              textAlign: 'center',
              border: '2px dashed',
              borderColor: 'divider',
              borderRadius: '14px',
              bgcolor: 'action.hover',
              m: 2
            }}
          >
            <i className='ri-alert-line' style={{ fontSize: 28, opacity: 0.25 }} />
            <Typography variant='body2' color='text.disabled' sx={{ mt: 1 }}>
              {f.noHazardsInStep}
            </Typography>
          </Box>
        ) : (
          <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            {step.hazards.map((hazard, hi) => (
              <Box
                key={hazard._key}
                sx={{
                  pl: 2,
                  borderLeft: '3px solid',
                  borderLeftColor: 'warning.main',
                  mb: 1
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                  <Box
                    sx={{
                      width: 20,
                      height: 20,
                      borderRadius: '6px',
                      background:
                        'linear-gradient(135deg, var(--mui-palette-warning-light), var(--mui-palette-warning-dark))',
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '0.6rem',
                      fontWeight: 700,
                      flexShrink: 0
                    }}
                  >
                    {hi + 1}
                  </Box>
                  <Typography variant='body2' fontWeight={700} color='text.primary'>
                    {hazard.hazardType || f.hazardLabel?.replace('{n}', String(hi + 1))}
                  </Typography>
                  {hazard.description && (
                    <Typography variant='caption' color='text.secondary' noWrap sx={{ flex: 1 }}>
                      — {hazard.description}
                    </Typography>
                  )}
                </Box>

                <Box sx={{ pl: 2, borderLeft: '2px solid', borderLeftColor: 'success.main' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                    <Box
                      sx={{
                        width: 22,
                        height: 22,
                        borderRadius: '7px',
                        bgcolor: 'success.lighter',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <i
                        className='ri-shield-check-line'
                        style={{ fontSize: 12, color: 'var(--mui-palette-success-main)' }}
                      />
                    </Box>
                    <Typography
                      variant='caption'
                      fontWeight={700}
                      color='text.primary'
                      sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.72rem' }}
                    >
                      {f.controls}
                    </Typography>
                    <Chip
                      label={hazard.controls.length}
                      size='small'
                      color='success'
                      variant='tonal'
                      sx={{ height: 18, fontSize: '0.62rem', fontWeight: 700 }}
                    />
                  </Box>

                  {hazard.controls.length === 0 && (
                    <Box
                      sx={{
                        py: 2,
                        textAlign: 'center',
                        border: '1px dashed',
                        borderColor: 'success.light',
                        borderRadius: '14px',
                        bgcolor: 'success.lighter',
                        mb: 1.5
                      }}
                    >
                      <i className='ri-shield-line' style={{ fontSize: 20, opacity: 0.4 }} />
                      <Typography variant='caption' color='success.dark' display='block' sx={{ mt: 0.5 }}>
                        {f.noControlsDefined}
                      </Typography>
                    </Box>
                  )}

                  {hazard.controls.map((ctrl, ci) => (
                    <Paper
                      key={ctrl._key}
                      elevation={0}
                      sx={{
                        border: '1.5px solid',
                        borderColor: 'success.light',
                        borderRadius: '14px',
                        p: 2,
                        mb: 1
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                        <Box
                          sx={{
                            width: 22,
                            height: 22,
                            borderRadius: '7px',
                            background:
                              'linear-gradient(135deg, var(--mui-palette-success-light), var(--mui-palette-success-dark))',
                            color: '#fff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.65rem',
                            fontWeight: 700,
                            flexShrink: 0
                          }}
                        >
                          {ci + 1}
                        </Box>
                        <Typography variant='caption' color='success.dark' fontWeight={700} sx={{ minWidth: 60 }}>
                          {f.controlLabel?.replace('{n}', String(ci + 1))}
                        </Typography>
                        <Autocomplete
                          options={enhancedControlTypeOptions}
                          getOptionLabel={o => o.label}
                          isOptionEqualToValue={(o, v) => o.value === v.value}
                          value={enhancedControlTypeOptions.find(o => o.value === ctrl.controlType) ?? null}
                          onChange={(_, v) =>
                            v && onUpdateControl(step._key, hazard._key, ctrl._key, { controlType: v.value })
                          }
                          sx={{ minWidth: 240 }}
                          renderOption={(props, o) => {
                            const { key, ...r } = props
                            const meta = CONTROL_TYPE_META[o.value.toString()]

                            
return (
                              <Box key={key} component='li' {...r} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1 }}>
                                <Box
                                  sx={{
                                    width: 32,
                                    height: 32,
                                    borderRadius: '8px',
                                    bgcolor: `${meta?.color || 'primary'}.lighter`,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: `${meta?.color || 'primary'}.main`
                                  }}
                                >
                                  <i className={meta?.icon || 'ri-shield-line'} style={{ fontSize: 16 }} />
                                </Box>
                                <Box sx={{ flex: 1, minWidth: 0 }}>
                                  <Typography variant='body1' fontWeight={500}>
                                    {o.label}
                                  </Typography>
                                  {meta?.descKey && f[meta.descKey] && (
                                    <Typography variant='body2' color='text.secondary' sx={{ mt: 0.25 }}>
                                      {f[meta.descKey]}
                                    </Typography>
                                  )}
                                </Box>
                              </Box>
                            )
                          }}
                          renderInput={p => <TextField {...p} label={f.type ?? 'Type'} sx={fieldSx} />}
                        />
                        <Box sx={{ flex: 1 }} />
                        <Tooltip title={f.removeControl}>
                          <IconButton
                            size='small'
                            color='error'
                            onClick={() => onRemoveControl(step._key, hazard._key, ctrl._key)}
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
                      </Box>

                      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                        <TextField
                          label={f.descriptionEn}
                          required
                          multiline
                          minRows={2}
                          value={ctrl.description}
                          onChange={e =>
                            onUpdateControl(step._key, hazard._key, ctrl._key, { description: e.target.value })
                          }
                          sx={fieldSx}
                        />
                        <TextField
                          label={f.descriptionAr}
                          multiline
                          minRows={2}
                          value={ctrl.descriptionAr}
                          onChange={e =>
                            onUpdateControl(step._key, hazard._key, ctrl._key, { descriptionAr: e.target.value })
                          }
                          inputProps={{ dir: 'rtl' }}
                          sx={fieldSx}
                        />
                      </Box>

                      <Box sx={{ mt: 2 }}>
                        <TextField
                          label={f.requiredPPE}
                          fullWidth
                          value={ctrl.ppeInput}
                          onChange={e =>
                            onUpdateControl(step._key, hazard._key, ctrl._key, { ppeInput: e.target.value })
                          }
                          onKeyDown={e => {
                            if (e.key === 'Enter') {
                              e.preventDefault()
                              onAddPPETag(step._key, hazard._key, ctrl._key, ctrl.ppeInput)
                            }
                          }}
                          slotProps={{
                            input: {
                              startAdornment: (
                                <i
                                  className='ri-hard-hat-line'
                                  style={{ marginInlineEnd: 6, fontSize: 14, opacity: 0.5 }}
                                />
                              )
                            }
                          }}
                          sx={fieldSx}
                        />
                        {ctrl.requiredPPE.length > 0 && (
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.75 }}>
                            {ctrl.requiredPPE.map(tag => (
                              <Chip
                                key={tag}
                                label={tag}
                                size='small'
                                variant='tonal'
                                onDelete={() => onRemovePPETag(step._key, hazard._key, ctrl._key, tag)}
                                sx={{ fontSize: '0.7rem' }}
                              />
                            ))}
                          </Box>
                        )}
                      </Box>
                    </Paper>
                  ))}

                  <Button
                    variant='outlined'
                    color='success'
                    size='small'
                    fullWidth
                    startIcon={<i className='ri-add-line' />}
                    onClick={() => onAddControl(step._key, hazard._key)}
                    sx={{
                      py: 1.25,
                      borderStyle: 'dashed',
                      borderWidth: '2px',
                      borderRadius: '14px',
                      fontWeight: 600,
                      textTransform: 'none',
                      fontSize: '0.875rem',
                      '&:hover': { 
                        borderStyle: 'solid', 
                        bgcolor: 'success.lighter',
                        transform: 'translateY(-1px)',
                        boxShadow: '0 4px 12px rgba(var(--mui-palette-success-mainChannel) / 0.2)'
                      },
                      transition: 'all 0.2s ease'
                    }}
                  >
                    {f.addControl}
                  </Button>
                </Box>
              </Box>
            ))}
          </Box>
        )}
      </Paper>
      )
    })}
    </Box>
  )
}

export default JSAFormControls
