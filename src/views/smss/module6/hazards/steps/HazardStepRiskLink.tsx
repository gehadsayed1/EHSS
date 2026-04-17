'use client'

/**
 * HazardStepRiskLink
 *
 * Step 2 — Risk Linking.
 * User selects an existing Risk Register record.
 * On selection:
 *   1. Full Risk is fetched (cached)
 *   2. risk.controlMeasures → suggested controls appended to form.controls
 *   3. RiskPreviewPanel renders the linked risk for user confirmation
 *
 * This is a FRONTEND-ONLY mapping — no backend rule engine.
 * Suggested controls are fully editable and removable.
 */

import { useState, useRef, useCallback } from 'react'
import {
  Box,
  Typography,
  Autocomplete,
  TextField,
  Button,
  Paper,
  Chip,
  CircularProgress,
  Divider,
  Alert
} from '@mui/material'
import { getRisks, getRiskById } from '@/services/riskService'
import type { RiskDataType } from '@/services/riskService'
import { ControlType } from '@/types/risk/enums'
import type { HazardFormState, HazardFormControl } from '../types'

let _seq = 0
const uid = () => `hc${++_seq}`

type Props = {
  form: HazardFormState
  patch: (partial: Partial<HazardFormState>) => void
}

// ─── Risk Preview Panel ───────────────────────────────────────────────────────

const RiskPreview = ({ risk }: { risk: RiskDataType }) => (
  <Box
    sx={{
      bgcolor: 'info.lighter',
      borderRadius: 1.5,
      p: 2,
      border: '1px solid',
      borderColor: 'info.light'
    }}
  >
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
      <i className='ri-links-line' style={{ color: 'var(--mui-palette-info-main)' }} />
      <Typography variant='subtitle2' fontWeight={700} color='info.dark'>
        Linked Risk
      </Typography>
      <Chip label={risk.riskNumber} size='small' color='info' variant='tonal' sx={{ fontFamily: 'monospace' }} />
      <Chip label={risk.statusName} size='small' variant='outlined' />
    </Box>
    <Typography variant='body2' fontWeight={600}>
      {risk.title}
    </Typography>
    {risk.titleAr && (
      <Typography variant='caption' color='text.secondary' dir='rtl' display='block'>
        {risk.titleAr}
      </Typography>
    )}
    {risk.description && (
      <Typography variant='caption' color='text.secondary' sx={{ mt: 0.5, display: 'block' }}>
        {risk.description}
      </Typography>
    )}
    <Divider sx={{ my: 1.5 }} />
    <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
      {risk.departmentName && (
        <Box>
          <Typography variant='caption' color='text.secondary' display='block'>
            Department
          </Typography>
          <Typography variant='body2' fontWeight={600}>
            {risk.departmentName}
          </Typography>
        </Box>
      )}
      {risk.riskOwnerName && (
        <Box>
          <Typography variant='caption' color='text.secondary' display='block'>
            Risk Owner
          </Typography>
          <Typography variant='body2' fontWeight={600}>
            {risk.riskOwnerName}
          </Typography>
        </Box>
      )}
      <Box>
        <Typography variant='caption' color='text.secondary' display='block'>
          Control Measures Available
        </Typography>
        <Typography variant='body2' fontWeight={600}>
          {risk.controlMeasures?.length ?? 0}
        </Typography>
      </Box>
    </Box>
  </Box>
)

// ─── Component ────────────────────────────────────────────────────────────────

const HazardStepRiskLink = ({ form, patch }: Props) => {
  const [riskOptions, setRiskOptions] = useState<RiskDataType[]>([])
  const [risksLoading, setRisksLoading] = useState(false)
  const [fetchingDetail, setFetchingDetail] = useState(false)
  const riskCache = useRef<Record<string, RiskDataType>>({})

  // Load risk list on first focus
  const loadRisks = useCallback(async () => {
    if (riskOptions.length > 0) return
    setRisksLoading(true)
    try {
      const res = await getRisks({ PageSize: 200 })
      setRiskOptions(res.items ?? [])
    } catch {
      /* silent */
    } finally {
      setRisksLoading(false)
    }
  }, [riskOptions.length])

  // On risk selected — fetch full record, suggest controls
  const handleRiskSelect = async (risk: RiskDataType | null) => {
    if (!risk) {
      patch({ riskRegisterId: null, linkedRisk: null })
      return
    }

    patch({ riskRegisterId: risk.id })

    // Use cache if available
    if (riskCache.current[risk.id]) {
      patch({ linkedRisk: riskCache.current[risk.id] })
      return
    }

    setFetchingDetail(true)
    try {
      const full = await getRiskById(risk.id)
      riskCache.current[full.id] = full
      patch({ linkedRisk: full })
    } catch {
      /* silent */
    } finally {
      setFetchingDetail(false)
    }
  }

  // Suggest controls from linked risk.controlMeasures → append to form.controls
  const suggestControls = () => {
    if (!form.linkedRisk) return
    const measures: any[] = form.linkedRisk.controlMeasures ?? []
    if (measures.length === 0) return
    const suggested: HazardFormControl[] = measures.map(m => ({
      _key: uid(),
      controlType: m.controlType ?? ControlType.AdministrativeControls,
      description: m.description ?? '',
      descriptionAr: m.descriptionAr ?? '',
      requiredPPE: m.requiredPPE ?? [],
      ppeInput: ''
    }))
    patch({ controls: [...form.controls, ...suggested] })
  }

  const currentRisk = riskOptions.find(r => r.id === form.riskRegisterId) ?? null

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Paper elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
        <Box sx={{ px: 2.5, py: 1.5, bgcolor: 'info.lighter', borderRadius: '8px 8px 0 0' }}>
          <Typography variant='subtitle2' fontWeight={700} color='info.dark'>
            <i className='ri-links-line' style={{ marginRight: 8 }} />
            Link to Risk Register (Optional)
          </Typography>
        </Box>
        <Box sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          <Typography variant='body2' color='text.secondary'>
            Linking this hazard to an existing Risk Register record enables automatic control suggestions based on the
            risk's existing control measures.
          </Typography>

          <Autocomplete
            options={riskOptions}
            loading={risksLoading || fetchingDetail}
            getOptionLabel={r => `${r.riskNumber} — ${r.title}`}
            isOptionEqualToValue={(o, v) => o.id === v.id}
            value={currentRisk}
            onOpen={loadRisks}
            onChange={(_, v) => handleRiskSelect(v)}
            renderOption={(props, r) => {
              const { key, ...rest } = props
              return (
                <Box key={key} component='li' {...rest}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Chip
                      label={r.riskNumber}
                      size='small'
                      variant='outlined'
                      sx={{ fontFamily: 'monospace', fontSize: '0.7rem' }}
                    />
                    <Box>
                      <Typography variant='body2' fontWeight={500}>
                        {r.title}
                      </Typography>
                      {r.departmentName && (
                        <Typography variant='caption' color='text.disabled'>
                          {r.departmentName}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                </Box>
              )
            }}
            renderInput={p => (
              <TextField
                {...p}
                label='Link to Risk Register'
                size='small'
                placeholder='Search by risk number or title…'
                InputProps={{
                  ...p.InputProps,
                  endAdornment: (
                    <>
                      {(risksLoading || fetchingDetail) && <CircularProgress size={16} />}
                      {p.InputProps.endAdornment}
                    </>
                  )
                }}
              />
            )}
          />

          {/* Risk preview */}
          {form.linkedRisk && <RiskPreview risk={form.linkedRisk} />}

          {/* Suggest controls button */}
          {form.linkedRisk && (form.linkedRisk.controlMeasures?.length ?? 0) > 0 && (
            <Box
              sx={{
                p: 2,
                border: '1px dashed',
                borderColor: 'success.light',
                borderRadius: 1.5,
                bgcolor: 'success.lighter',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 2
              }}
            >
              <Box>
                <Typography variant='body2' fontWeight={600} color='success.dark'>
                  <i className='ri-magic-line' style={{ marginRight: 6 }} />
                  {form.linkedRisk.controlMeasures.length} control measure
                  {form.linkedRisk.controlMeasures.length !== 1 ? 's' : ''} available
                </Typography>
                <Typography variant='caption' color='text.secondary'>
                  These will be added as editable controls in the next step.
                </Typography>
              </Box>
              <Button
                variant='contained'
                color='success'
                size='small'
                startIcon={<i className='ri-magic-line' />}
                onClick={suggestControls}
                sx={{ textTransform: 'none', whiteSpace: 'nowrap' }}
              >
                Suggest Controls
              </Button>
            </Box>
          )}

          {form.riskRegisterId && !form.linkedRisk && !fetchingDetail && (
            <Alert severity='info' icon={<i className='ri-information-line' />}>
              Hazard is linked. Control suggestions are only available when the full risk record is loaded.
            </Alert>
          )}

          {!form.riskRegisterId && (
            <Alert severity='info' variant='outlined' icon={<i className='ri-information-line' />}>
              Skipping this step is fine — you can add controls manually in the next step.
            </Alert>
          )}
        </Box>
      </Paper>
    </Box>
  )
}

export default HazardStepRiskLink
