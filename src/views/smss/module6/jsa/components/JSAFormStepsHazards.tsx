'use client'

import {
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  Collapse,
  IconButton,
  Tooltip,
  Autocomplete,
  Chip
} from '@mui/material'
import type { HazardListItem } from '@/services/jsaService'
import type { RiskDataType } from '@/services/riskService'
import type { FormStep, FormHazard } from '../JSAForm'
import type { RiskDict } from '@/hooks/useRiskTranslations'
import JSAFormRiskPreview from './JSAFormRiskPreview'

type Props = {
  f: RiskDict['jsa']['form']
  steps: FormStep[]
  hazardsList: HazardListItem[]
  loadingLookups: boolean
  linkingHazardKey: string | null
  risksList: RiskDataType[]
  risksLoading: boolean
  cardSx: object
  hdr: (bg: string) => object
  onAddStep: () => void
  onRemoveStep: (key: string) => void
  onUpdateStep: (key: string, patch: Partial<FormStep>) => void
  onAddHazard: (stepKey: string) => void
  onRemoveHazard: (stepKey: string, hazardKey: string) => void
  onUpdateHazard: (stepKey: string, hazardKey: string, patch: Partial<FormHazard>) => void
  onHazardSelect: (stepKey: string, hazardKey: string, hazard: HazardListItem | null) => void
  onSuggestControls: (stepKey: string, hazardKey: string, risk: RiskDataType) => void
  onOpenRiskLinker: (stepKey: string, hazardKey: string) => void
  onManualRiskLink: (stepKey: string, hazardKey: string, hazardId: string, risk: RiskDataType) => void
  onCancelRiskLink: () => void
}

const JSAFormStepsHazards = ({
  f,
  steps,
  hazardsList,
  loadingLookups,
  linkingHazardKey,
  risksList,
  risksLoading,
  cardSx,
  hdr,
  onAddStep,
  onRemoveStep,
  onUpdateStep,
  onAddHazard,
  onRemoveHazard,
  onUpdateHazard,
  onHazardSelect,
  onSuggestControls,
  onOpenRiskLinker,
  onManualRiskLink,
  onCancelRiskLink
}: Props) => (
  <Box>
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
      <Typography variant='subtitle1' fontWeight={700}>
        {f.steps} <Chip label={steps.length} size='small' color='primary' variant='outlined' sx={{ ml: 1 }} />
      </Typography>
      <Button size='small' variant='contained' startIcon={<i className='ri-add-line' />} onClick={onAddStep}>
        {f.addStep}
      </Button>
    </Box>

    {steps.length === 0 && (
      <Box sx={{ textAlign: 'center', py: 4, border: '2px dashed', borderColor: 'divider', borderRadius: 2 }}>
        <Typography variant='body2' color='text.disabled'>
          {f.noStepsYet}
        </Typography>
      </Box>
    )}

    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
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
                  fontWeight: 700,
                  flexShrink: 0
                }}
              >
                {si + 1}
              </Box>
              <Typography variant='body2' fontWeight={600}>
                {step.description || <span style={{ opacity: 0.4 }}>{f.stepLabel.replace('{n}', String(si + 1))}</span>}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 0.5 }}>
              <Tooltip title={step.expanded ? f.collapse : f.expand}>
                <IconButton size='small' onClick={() => onUpdateStep(step._key, { expanded: !step.expanded })}>
                  <i
                    className={step.expanded ? 'ri-arrow-up-s-line' : 'ri-arrow-down-s-line'}
                    style={{ fontSize: 18 }}
                  />
                </IconButton>
              </Tooltip>
              <Tooltip title={f.removeStep}>
                <IconButton size='small' color='error' onClick={() => onRemoveStep(step._key)}>
                  <i className='ri-delete-bin-line' style={{ fontSize: 16 }} />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>

          <Collapse in={step.expanded}>
            <Box sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2.5 }}>
                <TextField
                  label={f.descriptionEn}
                  size='small'
                  required
                  multiline
                  minRows={2}
                  value={step.description}
                  onChange={e => onUpdateStep(step._key, { description: e.target.value })}
                />
                <TextField
                  label={f.descriptionAr}
                  size='small'
                  multiline
                  minRows={2}
                  value={step.descriptionAr}
                  onChange={e => onUpdateStep(step._key, { descriptionAr: e.target.value })}
                  inputProps={{ dir: 'rtl' }}
                />
              </Box>

              {/* Hazards */}
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                  <Typography
                    variant='caption'
                    fontWeight={700}
                    color='error.main'
                    sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}
                  >
                    <i className='ri-alert-line' style={{ marginRight: 4 }} />
                    {f.hazards}
                    <Chip
                      label={step.hazards.length}
                      size='small'
                      color='error'
                      variant='outlined'
                      sx={{ ml: 1, height: 18, fontSize: '0.65rem' }}
                    />
                  </Typography>
                  <Button
                    size='small'
                    color='error'
                    variant='outlined'
                    startIcon={<i className='ri-add-line' />}
                    onClick={() => onAddHazard(step._key)}
                    sx={{ py: 0.25, fontSize: '0.75rem' }}
                  >
                    {f.addHazard}
                  </Button>
                </Box>

                {step.hazards.length === 0 && (
                  <Box sx={{ py: 1.5, px: 2, bgcolor: 'error.lighter', borderRadius: 1 }}>
                    <Typography variant='caption' color='error.main'>
                      {f.noHazardsDefined}
                    </Typography>
                  </Box>
                )}

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  {step.hazards.map((hazard, hi) => (
                    <Paper
                      key={hazard._key}
                      elevation={0}
                      sx={{ border: '1px solid', borderColor: 'error.light', borderRadius: 1.5 }}
                    >
                      {/* Hazard header */}
                      <Box
                        sx={{
                          px: 2,
                          py: 1,
                          bgcolor: 'error.lighter',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between'
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant='caption' fontWeight={700} color='error.dark'>
                            {f.hazardLabel.replace('{n}', String(hi + 1))}
                            {hazard.hazardType ? ` — ${hazard.hazardType}` : ''}
                          </Typography>
                          {hazard.riskRegisterId ? (
                            <Chip
                              label={`🟢 ${f.linkedToRisk}`}
                              size='small'
                              color='success'
                              variant='outlined'
                              sx={{ fontSize: '0.65rem', height: 18 }}
                            />
                          ) : (
                            <Chip
                              label={`⚪ ${f.notLinked}`}
                              size='small'
                              variant='outlined'
                              sx={{ fontSize: '0.65rem', height: 18 }}
                            />
                          )}
                        </Box>
                        <Box sx={{ display: 'flex', gap: 0.5 }}>
                          <Tooltip title={hazard.expanded ? f.collapse : f.expand}>
                            <IconButton
                              size='small'
                              onClick={() => onUpdateHazard(step._key, hazard._key, { expanded: !hazard.expanded })}
                            >
                              <i
                                className={hazard.expanded ? 'ri-arrow-up-s-line' : 'ri-arrow-down-s-line'}
                                style={{ fontSize: 16 }}
                              />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title={f.removeHazardShort}>
                            <IconButton
                              size='small'
                              color='error'
                              onClick={() => onRemoveHazard(step._key, hazard._key)}
                            >
                              <i className='ri-delete-bin-line' style={{ fontSize: 14 }} />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      </Box>

                      <Collapse in={hazard.expanded}>
                        <Box sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                          <Autocomplete
                            options={hazardsList}
                            loading={loadingLookups}
                            getOptionLabel={h =>
                              h.hazardNumber
                                ? `${h.hazardNumber} — ${h.hazardType || h.description}`
                                : h.hazardType || h.description || h.id
                            }
                            isOptionEqualToValue={(o, v) => o.id === v.id}
                            value={hazardsList.find(h => h.id === hazard.hazardId) ?? null}
                            onChange={(_, v) => onHazardSelect(step._key, hazard._key, v)}
                            renderOption={(props, h) => {
                              const { key, ...r } = props
                              return (
                                <Box key={key} component='li' {...r}>
                                  <Box>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                      {h.hazardNumber && (
                                        <Chip
                                          label={h.hazardNumber}
                                          size='small'
                                          variant='outlined'
                                          sx={{ fontSize: '0.65rem', height: 18 }}
                                        />
                                      )}
                                      <Typography variant='body2' color='error.main' fontWeight={500}>
                                        {h.hazardType || '—'}
                                      </Typography>
                                      {h.statusName && (
                                        <Chip
                                          label={h.statusName}
                                          size='small'
                                          variant='outlined'
                                          sx={{ fontSize: '0.65rem', height: 18 }}
                                        />
                                      )}
                                    </Box>
                                    <Typography variant='caption' color='text.secondary'>
                                      {h.description}
                                    </Typography>
                                    {h.riskRegisterId && (
                                      <Typography variant='caption' color='success.main' display='block'>
                                        <i className='ri-links-line' style={{ marginRight: 2 }} />
                                        {f.linkedToRiskLabel}
                                      </Typography>
                                    )}
                                  </Box>
                                </Box>
                              )
                            }}
                            renderInput={p => (
                              <TextField
                                {...p}
                                label={f.selectHazardFromRegistry}
                                size='small'
                                placeholder={f.searchHazardPlaceholder}
                                helperText={f.hazardAutoFillHint}
                              />
                            )}
                          />

                          <JSAFormRiskPreview
                            f={f}
                            risk={hazard.linkedRisk}
                            loading={hazard.riskLoading}
                            error={hazard.riskError}
                          />

                          {hazard.linkedRisk && (hazard.linkedRisk.controlMeasures?.length ?? 0) > 0 && (
                            <Button
                              size='small'
                              variant='outlined'
                              color='info'
                              startIcon={<i className='ri-magic-line' />}
                              onClick={() => onSuggestControls(step._key, hazard._key, hazard.linkedRisk!)}
                              sx={{ alignSelf: 'flex-start', fontSize: '0.75rem' }}
                            >
                              {f.suggestControls.replace('{count}', String(hazard.linkedRisk.controlMeasures.length))}
                            </Button>
                          )}

                          {!hazard.riskRegisterId && hazard.hazardId && (
                            <Box>
                              {linkingHazardKey === `${step._key}::${hazard._key}` ? (
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                  <Autocomplete
                                    options={risksList}
                                    loading={risksLoading}
                                    getOptionLabel={r => `${r.riskNumber} — ${r.title}`}
                                    isOptionEqualToValue={(o, v) => o.id === v.id}
                                    onChange={(_, v) => {
                                      if (v && hazard.hazardId)
                                        onManualRiskLink(step._key, hazard._key, hazard.hazardId, v)
                                    }}
                                    renderInput={p => (
                                      <TextField
                                        {...p}
                                        label={f.linkToRiskRegister}
                                        size='small'
                                        placeholder={f.searchRisk}
                                      />
                                    )}
                                  />
                                  <Button size='small' variant='text' onClick={onCancelRiskLink}>
                                    {f.cancel}
                                  </Button>
                                </Box>
                              ) : (
                                <Button
                                  size='small'
                                  variant='outlined'
                                  color='warning'
                                  startIcon={<i className='ri-link' />}
                                  onClick={() => onOpenRiskLinker(step._key, hazard._key)}
                                  sx={{ fontSize: '0.75rem' }}
                                >
                                  {f.linkToRiskRegister}
                                </Button>
                              )}
                            </Box>
                          )}

                          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2.5 }}>
                            <TextField
                              label={f.hazardTypeEn}
                              size='small'
                              value={hazard.hazardType}
                              onChange={e => onUpdateHazard(step._key, hazard._key, { hazardType: e.target.value })}
                            />
                            <TextField
                              label={f.hazardTypeAr}
                              size='small'
                              value={hazard.hazardTypeAr}
                              onChange={e => onUpdateHazard(step._key, hazard._key, { hazardTypeAr: e.target.value })}
                              inputProps={{ dir: 'rtl' }}
                            />
                            <TextField
                              label={f.descriptionEn}
                              size='small'
                              required
                              multiline
                              minRows={2}
                              value={hazard.description}
                              onChange={e => onUpdateHazard(step._key, hazard._key, { description: e.target.value })}
                            />
                            <TextField
                              label={f.descriptionAr}
                              size='small'
                              multiline
                              minRows={2}
                              value={hazard.descriptionAr}
                              onChange={e => onUpdateHazard(step._key, hazard._key, { descriptionAr: e.target.value })}
                              inputProps={{ dir: 'rtl' }}
                            />
                          </Box>
                        </Box>
                      </Collapse>
                    </Paper>
                  ))}
                </Box>
              </Box>
            </Box>
          </Collapse>
        </Paper>
      ))}
    </Box>
  </Box>
)

export default JSAFormStepsHazards
