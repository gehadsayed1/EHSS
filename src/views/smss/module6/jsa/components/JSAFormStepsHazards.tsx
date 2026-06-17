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
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  useTheme
} from '@mui/material'

import type { HazardListItem } from '@/services/jsaService'
import type { RiskDataType } from '@/services/riskService'
import type { FormStep, FormHazard, FormControl as FormControlType } from '../JSAForm'
import type { RiskDict } from '@/hooks/useRiskTranslations'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import JSAFormRiskPreview from './JSAFormRiskPreview'

// ── Shared field style ────────────────────────────────────────────────────────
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

type ControlTypeOption = { value: number; label: string }

type Props = {
  f: RiskDict['jsa']['form']
  steps: FormStep[]
  hazardsList: HazardListItem[]
  loadingLookups: boolean
  linkingHazardKey: string | null
  risksList: RiskDataType[]
  risksLoading: boolean
  controlTypeOptions: ControlTypeOption[]

  /** When true, renders the inline controls editor under each hazard.
   *  Set false in wizard mode (controls live on their own step 3). */
  showControls?: boolean

  /** When true, only renders step definitions (no hazard details) */
  stepsOnly?: boolean

  /** When true, only renders hazard details within steps (no step add/remove) */
  hazardsOnly?: boolean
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
  onAddControl: (stepKey: string, hazardKey: string) => void
  onRemoveControl: (stepKey: string, hazardKey: string, ctrlKey: string) => void
  onUpdateControl: (stepKey: string, hazardKey: string, ctrlKey: string, patch: Partial<FormControlType>) => void
  onAddPPETag: (stepKey: string, hazardKey: string, ctrlKey: string, value: string) => void
  onRemovePPETag: (stepKey: string, hazardKey: string, ctrlKey: string, tag: string) => void
}

const JSAFormStepsHazards = ({
  f,
  steps,
  hazardsList,
  loadingLookups,
  linkingHazardKey,
  risksList,
  risksLoading,
  controlTypeOptions,
  showControls = true,
  stepsOnly = false,
  hazardsOnly = false,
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
  onCancelRiskLink,
  onAddControl,
  onRemoveControl,
  onUpdateControl,
  onAddPPETag,
  onRemovePPETag
}: Props) => {
  const theme = useTheme()

  return (
    <Box>
      {/* Page heading */}
      <Box sx={{ textAlign: 'center', mb: 3 }}>
        <Box
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 52,
            height: 52,
            borderRadius: '14px',
            bgcolor: hazardsOnly ? 'warning.lighter' : 'primary.lighter',
            mb: 2
          }}
        >
          <i
            className={hazardsOnly ? 'ri-alert-line' : 'ri-list-ordered'}
            style={{
              fontSize: 26,
              color: hazardsOnly ? 'var(--mui-palette-warning-main)' : 'var(--mui-palette-primary-main)'
            }}
          />
        </Box>
        <Typography variant='h5' fontWeight={700} gutterBottom>
          {hazardsOnly ? (f.hazards ?? 'Hazards') : (f.steps ?? 'Steps')}
        </Typography>
        <Typography variant='body1' color='text.secondary' sx={{ maxWidth: 480, mx: 'auto' }}>
          {hazardsOnly
            ? (f.noHazardsHint ?? 'Add hazards to each step and link them to the risk register')
            : (f.noStepsYet ?? 'Define the job steps that make up this task')}
        </Typography>
      </Box>

      {!hazardsOnly && (
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
          <Typography variant='subtitle1' fontWeight={700}>
            {f.steps} <Chip label={steps.length} size='small' color='primary' variant='outlined' sx={{ ml: 1 }} />
          </Typography>
          <PermissionGate permission={PERMISSIONS.JSA.EDIT}>
            <Button size='small' variant='contained' startIcon={<i className='ri-add-line' />} onClick={onAddStep}>
              {f.addStep}
            </Button>
          </PermissionGate>
        </Box>
      )}

      {hazardsOnly && (
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
          <Typography variant='subtitle1' fontWeight={700}>
            {f.steps} <Chip label={steps.length} size='small' color='primary' variant='outlined' sx={{ ml: 1 }} />
          </Typography>
        </Box>
      )}

      {steps.length === 0 && (
        <Box
          sx={{
            textAlign: 'center',
            py: 5,
            border: '2px dashed',
            borderColor: 'divider',
            borderRadius: '14px',
            bgcolor: 'action.hover'
          }}
        >
          <i className={hazardsOnly ? 'ri-alert-line' : 'ri-list-ordered'} style={{ fontSize: 32, opacity: 0.25 }} />
          <Typography variant='body2' color='text.disabled' sx={{ mt: 1 }}>
            {f.noStepsYet}
          </Typography>
        </Box>
      )}

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {steps.map((step, si) => (
          <Paper key={step._key} sx={cardSx} elevation={0}>
            {/* Step header — theme-aware background, works in dark mode */}
            <Box sx={hdr('')}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box
                  sx={{
                    width: 30,
                    height: 30,
                    borderRadius: '10px',
                    background:
                      'linear-gradient(135deg, var(--mui-palette-primary-light), var(--mui-palette-primary-dark))',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    flexShrink: 0,
                    boxShadow: '0 2px 8px rgba(var(--mui-palette-primary-mainChannel) / 0.35)'
                  }}
                >
                  {si + 1}
                </Box>
                <Box>
                  <Typography variant='body2' fontWeight={700} color='text.primary'>
                    {step.description || (
                      <span style={{ opacity: 0.4 }}>{f.stepLabel.replace('{n}', String(si + 1))}</span>
                    )}
                  </Typography>
                  {step.descriptionAr && (
                    <Typography variant='caption' color='text.secondary' dir='rtl' display='block'>
                      {step.descriptionAr}
                    </Typography>
                  )}
                </Box>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                {!hazardsOnly && (
                  <Chip
                    label={`${step.hazards.length} ${f.hazards ?? 'hazards'}`}
                    size='small'
                    color='warning'
                    variant='tonal'
                    icon={<i className='ri-alert-line' style={{ fontSize: 11, marginLeft: 6 }} />}
                    sx={{ fontSize: '0.7rem', fontWeight: 600 }}
                  />
                )}
                <Tooltip title={step.expanded ? f.collapse : f.expand}>
                  <IconButton size='small' onClick={() => onUpdateStep(step._key, { expanded: !step.expanded })}>
                    <i
                      className={step.expanded ? 'ri-arrow-up-s-line' : 'ri-arrow-down-s-line'}
                      style={{ fontSize: 18 }}
                    />
                  </IconButton>
                </Tooltip>
                {!hazardsOnly && (
                  <PermissionGate permission={PERMISSIONS.JSA.EDIT}>
                    <Tooltip title={f.removeStep}>
                      <IconButton
                        size='small'
                        color='error'
                        onClick={() => onRemoveStep(step._key)}
                        sx={{ borderRadius: '8px', '&:hover': { bgcolor: 'error.lighter' } }}
                      >
                        <i className='ri-delete-bin-line' style={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>
                  </PermissionGate>
                )}
              </Box>
            </Box>

            <Collapse in={step.expanded}>
              <Box sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                {/* Step description fields — shown in stepsOnly and full mode, hidden in hazardsOnly */}
                {!hazardsOnly && (
                  <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                    <TextField
                      label={f.descriptionEn}
                      required
                      multiline
                      rows={2}
                      value={step.description}
                      onChange={e => onUpdateStep(step._key, { description: e.target.value })}
                      sx={fieldSx}
                    />
                    <TextField
                      label={f.descriptionAr}
                      multiline
                      rows={2}
                      value={step.descriptionAr}
                      onChange={e => onUpdateStep(step._key, { descriptionAr: e.target.value })}
                      inputProps={{ dir: 'rtl' }}
                      sx={fieldSx}
                    />
                  </Box>
                )}

                {/* Hazards — shown in hazardsOnly and full mode, hidden in stepsOnly */}
                {!stepsOnly && (
                  <Box>
                    {/* Hazards section header */}
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        mb: 1.5,
                        pb: 1.5,
                        borderBottom: '1px dashed',
                        borderColor: 'divider'
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Box
                          sx={{
                            width: 24,
                            height: 24,
                            borderRadius: '8px',
                            bgcolor: 'warning.lighter',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                          }}
                        >
                          <i
                            className='ri-alert-line'
                            style={{ fontSize: 13, color: 'var(--mui-palette-warning-main)' }}
                          />
                        </Box>
                        <Typography
                          variant='caption'
                          fontWeight={700}
                          color='text.primary'
                          sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}
                        >
                          {f.hazards}
                        </Typography>
                        <Chip
                          label={step.hazards.length}
                          size='small'
                          color='warning'
                          variant='tonal'
                          sx={{ height: 18, fontSize: '0.65rem', fontWeight: 700 }}
                        />
                      </Box>
                      <PermissionGate permission={PERMISSIONS.JSA.EDIT}>
                        <Button
                          size='small'
                          variant='contained'
                          color='warning'
                          startIcon={<i className='ri-add-line' />}
                          onClick={() => onAddHazard(step._key)}
                          sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '8px', py: 0.5 }}
                        >
                          {f.addHazard}
                        </Button>
                      </PermissionGate>
                    </Box>

                    {step.hazards.length === 0 && (
                      <Box
                        sx={{
                          py: 3,
                          textAlign: 'center',
                          border: '2px dashed',
                          borderColor: 'warning.light',
                          borderRadius: '14px',
                          bgcolor: 'warning.lighter',
                          mb: 1
                        }}
                      >
                        <i
                          className='ri-alert-line'
                          style={{ fontSize: 28, color: 'var(--mui-palette-warning-main)', opacity: 0.5 }}
                        />
                        <Typography variant='body2' color='warning.dark' fontWeight={600} sx={{ mt: 1 }}>
                          {f.noHazardsDefined}
                        </Typography>
                      </Box>
                    )}

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                      {step.hazards.map((hazard, hi) => (
                        <Paper
                          key={hazard._key}
                          elevation={0}
                          sx={{
                            border: '1.5px solid',
                            borderColor: 'warning.light',
                            borderRadius: '14px',
                            overflow: 'hidden'
                          }}
                        >
                          {/* Hazard header — theme-aware */}
                          <Box
                            sx={{
                              px: 2.5,
                              py: 1.25,
                              bgcolor: 'action.selected',
                              borderBottom: '1px solid',
                              borderColor: 'divider',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between'
                            }}
                          >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                              <Box
                                sx={{
                                  width: 22,
                                  height: 22,
                                  borderRadius: '7px',
                                  background:
                                    'linear-gradient(135deg, var(--mui-palette-warning-light), var(--mui-palette-warning-dark))',
                                  color: '#fff',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontSize: '0.65rem',
                                  fontWeight: 700,
                                  flexShrink: 0
                                }}
                              >
                                {hi + 1}
                              </Box>
                              <Typography variant='body2' fontWeight={700} color='text.primary'>
                                {hazard.hazardType || f.hazardLabel.replace('{n}', String(hi + 1))}
                              </Typography>
                              {hazard.riskRegisterId ? (
                                <Chip
                                  label={f.linkedToRisk}
                                  size='small'
                                  color='success'
                                  variant='tonal'
                                  icon={<i className='ri-links-line' style={{ fontSize: 10, marginLeft: 6 }} />}
                                  sx={{ fontSize: '0.65rem', height: 18, fontWeight: 600 }}
                                />
                              ) : (
                                <Chip
                                  label={f.notLinked}
                                  size='small'
                                  variant='outlined'
                                  sx={{ fontSize: '0.65rem', height: 18, opacity: 0.6 }}
                                />
                              )}
                              {(() => {
                                const h = hazardsList.find(x => x.id === hazard.hazardId)

                                if (!h?.inherentRiskLevel) return null
                                
return (
                                  <Chip
                                    label={h.inherentRiskLevel}
                                    size='small'
                                    color={
                                      h.inherentRiskLevel === 'Critical'
                                        ? 'error'
                                        : h.inherentRiskLevel === 'High'
                                          ? 'warning'
                                          : h.inherentRiskLevel === 'Medium'
                                            ? 'info'
                                            : 'success'
                                    }
                                    variant='tonal'
                                    sx={{ fontSize: '0.65rem', height: 18, fontWeight: 600 }}
                                  />
                                )
                              })()}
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
                              <PermissionGate permission={PERMISSIONS.JSA.EDIT}>
                                <Tooltip title={f.removeHazardShort}>
                                  <IconButton
                                    size='small'
                                    color='error'
                                    onClick={() => onRemoveHazard(step._key, hazard._key)}
                                    sx={{ borderRadius: '8px', '&:hover': { bgcolor: 'error.lighter' } }}
                                  >
                                    <i className='ri-delete-bin-line' style={{ fontSize: 14 }} />
                                  </IconButton>
                                </Tooltip>
                              </PermissionGate>
                            </Box>
                          </Box>

                          <Collapse in={hazard.expanded}>
                            <Box sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 2 }}>
                              {/* Hazard registry selector */}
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
                                          {h.inherentRiskLevel && (
                                            <Chip
                                              label={h.inherentRiskLevel}
                                              size='small'
                                              color={
                                                h.inherentRiskLevel === 'Critical'
                                                  ? 'error'
                                                  : h.inherentRiskLevel === 'High'
                                                    ? 'warning'
                                                    : h.inherentRiskLevel === 'Medium'
                                                      ? 'info'
                                                      : 'success'
                                              }
                                              variant='tonal'
                                              sx={{ fontSize: '0.65rem', height: 18, fontWeight: 600 }}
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
                                    placeholder={f.searchHazardPlaceholder}
                                    helperText={f.hazardAutoFillHint}
                                    sx={fieldSx}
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
                                <Box
                                  sx={{
                                    p: 1.5,
                                    border: '1px dashed',
                                    borderColor: 'info.light',
                                    borderRadius: '14px',
                                    bgcolor: 'info.lighter',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: 2
                                  }}
                                >
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <i
                                      className='ri-magic-line'
                                      style={{ fontSize: 16, color: 'var(--mui-palette-info-main)' }}
                                    />
                                    <Typography variant='body2' fontWeight={600} color='info.dark'>
                                      {f.suggestControls.replace(
                                        '{count}',
                                        String(hazard.linkedRisk.controlMeasures.length)
                                      )}
                                    </Typography>
                                  </Box>
                                  <Button
                                    size='small'
                                    variant='contained'
                                    color='info'
                                    startIcon={<i className='ri-magic-line' />}
                                    onClick={() => onSuggestControls(step._key, hazard._key, hazard.linkedRisk!)}
                                    sx={{
                                      textTransform: 'none',
                                      fontWeight: 600,
                                      borderRadius: '8px',
                                      whiteSpace: 'nowrap'
                                    }}
                                  >
                                    {f.suggestControls.replace(
                                      '{count}',
                                      String(hazard.linkedRisk.controlMeasures.length)
                                    )}
                                  </Button>
                                </Box>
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
                                            placeholder={f.searchRisk}
                                            sx={fieldSx}
                                          />
                                        )}
                                      />
                                      <Button
                                        size='small'
                                        variant='text'
                                        onClick={onCancelRiskLink}
                                        sx={{ alignSelf: 'flex-start' }}
                                      >
                                        {f.cancel}
                                      </Button>
                                    </Box>
                                  ) : (
                                    <PermissionGate permission={PERMISSIONS.JSA.EDIT}>
                                      <Button
                                        size='small'
                                        variant='outlined'
                                        color='warning'
                                        startIcon={<i className='ri-link-m' />}
                                        onClick={() => onOpenRiskLinker(step._key, hazard._key)}
                                        sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '8px' }}
                                      >
                                        {f.linkToRiskRegister}
                                      </Button>
                                    </PermissionGate>
                                  )}
                                </Box>
                              )}
                            </Box>
                          ) : (
                            <Box>
                              {/* Hazard type + description fields */}
                              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                                <TextField
                                  label={f.hazardTypeEn}
                                  value={hazard.hazardType}
                                  onChange={e => onUpdateHazard(step._key, hazard._key, { hazardType: e.target.value })}
                                  sx={fieldSx}
                                />
                                <TextField
                                  label={f.hazardTypeAr}
                                  size='small'
                                  value={hazard.hazardTypeAr}
                                  onChange={e =>
                                    onUpdateHazard(step._key, hazard._key, { hazardTypeAr: e.target.value })
                                  }
                                  inputProps={{ dir: 'rtl' }}
                                  sx={fieldSx}
                                />
                                <TextField
                                  label={f.descriptionEn}
                                  required
                                  multiline
                                  rows={2}
                                  value={hazard.description}
                                  onChange={e =>
                                    onUpdateHazard(step._key, hazard._key, { description: e.target.value })
                                  }
                                  sx={fieldSx}
                                />
                                <TextField
                                  label={f.descriptionAr}
                                  multiline
                                  rows={2}
                                  value={hazard.descriptionAr}
                                  onChange={e =>
                                    onUpdateHazard(step._key, hazard._key, { descriptionAr: e.target.value })
                                  }
                                  inputProps={{ dir: 'rtl' }}
                                  sx={fieldSx}
                                />
                              </Box>

                              {showControls && (
                                <Box
                                  sx={{
                                    mt: 1,
                                    p: 2,
                                    border: '1.5px solid',
                                    borderColor: 'success.light',
                                    borderRadius: '14px',
                                    bgcolor: 'success.lighter'
                                  }}
                                >
                                  <Box
                                    sx={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'space-between',
                                      mb: 1.5
                                    }}
                                  >
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                      <i
                                        className='ri-shield-check-line'
                                        style={{ fontSize: 14, color: 'var(--mui-palette-success-main)' }}
                                      />
                                      <Typography
                                        variant='caption'
                                        fontWeight={700}
                                        color='success.dark'
                                        sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}
                                      >
                                        {f.controls}
                                      </Typography>
                                      <Chip
                                        label={hazard.controls.length}
                                        size='small'
                                        color='success'
                                        variant='tonal'
                                        sx={{ height: 18, fontSize: '0.65rem', fontWeight: 700 }}
                                      />
                                    </Box>
                                    <PermissionGate permission={PERMISSIONS.JSA.EDIT}>
                                      <Button
                                        size='small'
                                        color='success'
                                        variant='contained'
                                        startIcon={<i className='ri-add-line' />}
                                        onClick={() => onAddControl(step._key, hazard._key)}
                                        sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '8px', py: 0.5 }}
                                      >
                                        {f.addControl}
                                      </Button>
                                    </PermissionGate>
                                  </Box>

                                  {hazard.controls.length === 0 && (
                                    <Box
                                      sx={{
                                        py: 2,
                                        textAlign: 'center',
                                        border: '1px dashed',
                                        borderColor: 'success.main',
                                        borderRadius: '10px',
                                        bgcolor: 'background.paper',
                                        opacity: 0.7
                                      }}
                                    >
                                      <i className='ri-shield-line' style={{ fontSize: 20, opacity: 0.4 }} />
                                      <Typography
                                        variant='caption'
                                        color='success.dark'
                                        display='block'
                                        sx={{ mt: 0.5 }}
                                      >
                                        {f.noControlsDefined}
                                      </Typography>
                                    </Box>
                                  )}

                                  <Box
                                    sx={{
                                      display: 'flex',
                                      flexDirection: 'column',
                                      gap: 1.5,
                                      mt: hazard.controls.length > 0 ? 1.5 : 0
                                    }}
                                  >
                                    {hazard.controls.map((ctrl, ci) => (
                                      <Paper
                                        key={ctrl._key}
                                        elevation={0}
                                        sx={{
                                          border: '1.5px solid',
                                          borderColor: 'success.light',
                                          borderRadius: '14px',
                                          p: 2,
                                          bgcolor: 'background.paper'
                                        }}
                                      >
                                        <Box
                                          sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            mb: 2
                                          }}
                                        >
                                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <Box
                                              sx={{
                                                width: 22,
                                                height: 22,
                                                borderRadius: '7px',
                                                bgcolor: 'success.main',
                                                color: '#fff',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontSize: '0.65rem',
                                                fontWeight: 700
                                              }}
                                            >
                                              {ci + 1}
                                            </Box>
                                            <Typography variant='caption' fontWeight={700} color='success.dark'>
                                              {f.controlLabel.replace('{n}', String(ci + 1))}
                                            </Typography>
                                          </Box>
                                          <PermissionGate permission={PERMISSIONS.JSA.EDIT}>
                                            <Tooltip title={f.removeControl}>
                                              <IconButton
                                                size='small'
                                                color='error'
                                                onClick={() => onRemoveControl(step._key, hazard._key, ctrl._key)}
                                                sx={{
                                                  borderRadius: '8px',
                                                  border: '1px solid',
                                                  borderColor: 'error.light',
                                                  bgcolor: 'error.lighter',
                                                  '&:hover': {
                                                    bgcolor: 'error.main',
                                                    color: '#fff',
                                                    borderColor: 'error.main'
                                                  }
                                                }}
                                              >
                                                <i className='ri-delete-bin-line' style={{ fontSize: 14 }} />
                                              </IconButton>
                                            </Tooltip>
                                          </PermissionGate>
                                        </Box>

                                        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                                          <FormControl size='small' fullWidth>
                                            <InputLabel>{f.controlType}</InputLabel>
                                            <Select
                                              label={f.controlType}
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

                                          <Box>
                                            <TextField
                                              label={f.requiredPPEShort}
                                              fullWidth
                                              value={ctrl.ppeInput}
                                              onChange={e =>
                                                onUpdateControl(step._key, hazard._key, ctrl._key, {
                                                  ppeInput: e.target.value
                                                })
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
                                                      style={{ marginInlineEnd: 6, fontSize: 14, opacity: 0.45 }}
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
                                                    onDelete={() =>
                                                      onRemovePPETag(step._key, hazard._key, ctrl._key, tag)
                                                    }
                                                    sx={{ fontSize: '0.7rem' }}
                                                  />
                                                ))}
                                              </Box>
                                            )}
                                          </Box>

                                          <TextField
                                            label={f.descriptionEn}
                                            required
                                            multiline
                                            rows={2}
                                            value={ctrl.description}
                                            onChange={e =>
                                              onUpdateControl(step._key, hazard._key, ctrl._key, {
                                                description: e.target.value
                                              })
                                            }
                                            sx={fieldSx}
                                          />
                                          <TextField
                                            label={f.descriptionAr}
                                            multiline
                                            rows={2}
                                            value={ctrl.descriptionAr}
                                            onChange={e =>
                                              onUpdateControl(step._key, hazard._key, ctrl._key, {
                                                descriptionAr: e.target.value
                                              })
                                            }
                                            inputProps={{ dir: 'rtl' }}
                                            sx={fieldSx}
                                          />
                                        </Box>
                                      </Paper>
                                    ))}
                                  </Box>
                                </Box>
                              )}
                            </Box>
                          </Collapse>
                        </Paper>
                      ))}
                    </Box>
                  </Box>
                )}
              </Box>
            </Collapse>
          </Paper>
        ))}
      </Box>
    </Box>
  )
}

export default JSAFormStepsHazards
