'use client'

import {
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  IconButton,
  Tooltip,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material'
import type { FormStep, FormControl as FormControlType } from '../JSAForm'
import type { RiskDict } from '@/hooks/useRiskTranslations'
import { ControlType } from '@/types/risk/enums'

type ControlTypeOption = { value: number; label: string }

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

const JSAFormControls = ({
  f,
  steps,
  controlTypeOptions,
  cardSx,
  hdr,
  onAddControl,
  onRemoveControl,
  onUpdateControl,
  onAddPPETag,
  onRemovePPETag
}: Props) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
    {steps.length === 0 && (
      <Box sx={{ py: 5, textAlign: 'center', border: '1px dashed', borderColor: 'divider', borderRadius: 2 }}>
        <i className='ri-arrow-left-line' style={{ fontSize: 28, opacity: 0.3 }} />
        <Typography variant='body2' color='text.disabled' sx={{ mt: 1 }}>
          {f.noStepsDefined}
        </Typography>
      </Box>
    )}

    {steps.map((step, si) => (
      <Paper key={step._key} sx={cardSx} elevation={0}>
        <Box sx={hdr('grey.100')}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                bgcolor: 'primary.main',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.75rem',
                fontWeight: 700
              }}
            >
              {si + 1}
            </Box>
            <Typography variant='body2' fontWeight={600}>
              {step.description || f.stepLabel.replace('{n}', String(si + 1))}
            </Typography>
          </Box>
          <Chip
            label={
              step.hazards.length === 1
                ? f.hazardCount.replace('{count}', String(step.hazards.length))
                : f.hazardCountPlural.replace('{count}', String(step.hazards.length))
            }
            size='small'
            color='error'
            variant='tonal'
          />
        </Box>

        {step.hazards.length === 0 ? (
          <Box sx={{ p: 3, textAlign: 'center' }}>
            <Typography variant='body2' color='text.disabled'>
              {f.noHazardsInStep}
            </Typography>
          </Box>
        ) : (
          <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            {step.hazards.map((hazard, hi) => (
              <Box key={hazard._key} sx={{ pl: 2, borderLeft: '3px solid', borderLeftColor: 'error.main' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                  <Box
                    sx={{
                      width: 20,
                      height: 20,
                      borderRadius: '50%',
                      bgcolor: 'error.main',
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
                  <Typography variant='body2' fontWeight={700} color='error.dark'>
                    {hazard.hazardType || f.hazardLabel.replace('{n}', String(hi + 1))}
                  </Typography>
                  {hazard.description && (
                    <Typography variant='caption' color='text.secondary' noWrap sx={{ flex: 1 }}>
                      — {hazard.description}
                    </Typography>
                  )}
                </Box>

                <Box sx={{ pl: 1.5, borderLeft: '2px solid', borderLeftColor: 'success.light' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <i
                      className='ri-shield-check-line'
                      style={{ fontSize: 13, color: 'var(--mui-palette-success-main)' }}
                    />
                    <Typography
                      variant='caption'
                      fontWeight={700}
                      color='success.dark'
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
                        borderRadius: 1,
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

                  {hazard.controls.length > 0 && (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 1.5 }}>
                      {hazard.controls.map((ctrl, ci) => (
                        <Paper
                          key={ctrl._key}
                          elevation={0}
                          sx={{
                            border: '1px solid',
                            borderColor: 'success.light',
                            borderRadius: 1.5,
                            p: 2,
                            bgcolor: 'background.paper'
                          }}
                        >
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                            <Typography variant='caption' color='success.dark' fontWeight={700} sx={{ minWidth: 60 }}>
                              {f.controlLabel.replace('{n}', String(ci + 1))}
                            </Typography>
                            <FormControl size='small' sx={{ minWidth: 180 }}>
                              <InputLabel>{f.type}</InputLabel>
                              <Select
                                label={f.type}
                                value={ctrl.controlType}
                                onChange={e =>
                                  onUpdateControl(step._key, hazard._key, ctrl._key, {
                                    controlType: Number(e.target.value)
                                  })
                                }
                              >
                                {controlTypeOptions.map(o => (
                                  <MenuItem key={o.value} value={o.value}>
                                    {o.label}
                                  </MenuItem>
                                ))}
                              </Select>
                            </FormControl>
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
                                  '&:hover': { bgcolor: 'error.main', color: '#fff', borderColor: 'error.main' }
                                }}
                              >
                                <i className='ri-delete-bin-line' style={{ fontSize: 15 }} />
                              </IconButton>
                            </Tooltip>
                          </Box>

                          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2.5 }}>
                            <TextField
                              label={f.descriptionEn}
                              size='small'
                              required
                              multiline
                              minRows={2}
                              value={ctrl.description}
                              onChange={e =>
                                onUpdateControl(step._key, hazard._key, ctrl._key, { description: e.target.value })
                              }
                            />
                            <TextField
                              label={f.descriptionAr}
                              size='small'
                              multiline
                              minRows={2}
                              value={ctrl.descriptionAr}
                              onChange={e =>
                                onUpdateControl(step._key, hazard._key, ctrl._key, { descriptionAr: e.target.value })
                              }
                              inputProps={{ dir: 'rtl' }}
                            />
                          </Box>

                          <Box sx={{ mt: 2 }}>
                            <TextField
                              label={f.requiredPPE}
                              size='small'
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
                              InputProps={{
                                startAdornment: (
                                  <i
                                    className='ri-hard-hat-line'
                                    style={{ marginRight: 6, fontSize: 14, opacity: 0.5 }}
                                  />
                                )
                              }}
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
                    </Box>
                  )}

                  <Button
                    variant='outlined'
                    color='success'
                    size='small'
                    startIcon={<i className='ri-add-line' />}
                    onClick={() => onAddControl(step._key, hazard._key)}
                    fullWidth
                    sx={{
                      py: 0.875,
                      borderStyle: 'dashed',
                      fontWeight: 600,
                      '&:hover': { borderStyle: 'solid', bgcolor: 'success.lighter' }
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
    ))}
  </Box>
)

export default JSAFormControls
