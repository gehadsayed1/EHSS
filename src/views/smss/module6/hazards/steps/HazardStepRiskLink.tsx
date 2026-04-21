'use client'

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
import { getRiskById } from '@/services/riskService'
import type { RiskDataType } from '@/services/riskService'
import { getRiskLookup } from '@/services/riskLookupCache'
import { ControlType } from '@/types/risk/enums'
import type { HazardFormState, HazardFormControl } from '../types'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'

let _seq = 0
const uid = () => `hc${++_seq}`

type Props = {
  form: HazardFormState
  patch: (partial: Partial<HazardFormState>) => void
}

const RiskPreview = ({ risk, rl }: { risk: RiskDataType; rl: Record<string, string> }) => (
  <Box sx={{ bgcolor: 'info.lighter', borderRadius: 1.5, p: 2, border: '1px solid', borderColor: 'info.light' }}>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
      <i className='ri-links-line' style={{ color: 'var(--mui-palette-info-main)' }} />
      <Typography variant='subtitle2' fontWeight={700} color='info.dark'>
        {rl.linkedRisk ?? 'Linked Risk'}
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
            {rl.department ?? 'Department'}
          </Typography>
          <Typography variant='body2' fontWeight={600}>
            {risk.departmentName}
          </Typography>
        </Box>
      )}
      {risk.riskOwnerName && (
        <Box>
          <Typography variant='caption' color='text.secondary' display='block'>
            {rl.riskOwner ?? 'Risk Owner'}
          </Typography>
          <Typography variant='body2' fontWeight={600}>
            {risk.riskOwnerName}
          </Typography>
        </Box>
      )}
      <Box>
        <Typography variant='caption' color='text.secondary' display='block'>
          {rl.controlMeasuresAvailable ?? 'Control Measures Available'}
        </Typography>
        <Typography variant='body2' fontWeight={600}>
          {risk.controlMeasures?.length ?? 0}
        </Typography>
      </Box>
    </Box>
  </Box>
)

const HazardStepRiskLink = ({ form, patch }: Props) => {
  const t = useRiskTranslations()
  const rl = t?.hazard?.riskLink ?? {}

  const [riskOptions, setRiskOptions] = useState<RiskDataType[]>([])
  const [risksLoading, setRisksLoading] = useState(false)
  const [fetchingDetail, setFetchingDetail] = useState(false)
  const riskCache = useRef<Record<string, RiskDataType>>({})

  const loadRisks = useCallback(async () => {
    if (riskOptions.length > 0) return
    setRisksLoading(true)
    try {
      const items = await getRiskLookup()
      setRiskOptions(items as any)
    } catch {
      /* silent */
    } finally {
      setRisksLoading(false)
    }
  }, [riskOptions.length])

  const handleRiskSelect = async (risk: RiskDataType | null) => {
    if (!risk) {
      patch({ riskRegisterId: null, linkedRisk: null })
      return
    }
    patch({ riskRegisterId: risk.id })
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
  const measureCount = form.linkedRisk?.controlMeasures?.length ?? 0

  const suggestTitle =
    measureCount === 1
      ? (rl.suggestControlsTitle ?? '{count} control measure available').replace('{count}', '1')
      : (rl.suggestControlsTitlePlural ?? '{count} control measures available').replace('{count}', String(measureCount))

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <Paper elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
        <Box sx={{ px: 2.5, py: 1.5, bgcolor: 'info.lighter', borderRadius: '8px 8px 0 0' }}>
          <Typography variant='subtitle2' fontWeight={700} color='info.dark'>
            <i className='ri-links-line' style={{ marginRight: 8 }} />
            {rl.sectionTitle ?? 'Link to Risk Register (Optional)'}
          </Typography>
        </Box>
        <Box sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          <Typography variant='body2' color='text.secondary'>
            {rl.description ??
              'Linking this hazard to an existing Risk Register record enables automatic control suggestions.'}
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
                label={rl.searchLabel ?? 'Link to Risk Register'}
                size='small'
                placeholder={rl.searchPlaceholder ?? 'Search by risk number or title…'}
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

          {form.linkedRisk && <RiskPreview risk={form.linkedRisk} rl={rl} />}

          {form.linkedRisk && measureCount > 0 && (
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
                  {suggestTitle}
                </Typography>
                <Typography variant='caption' color='text.secondary'>
                  {rl.suggestControlsHint ?? 'These will be added as editable controls in the next step.'}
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
                {rl.suggestControlsButton ?? 'Suggest Controls'}
              </Button>
            </Box>
          )}

          {form.riskRegisterId && !form.linkedRisk && !fetchingDetail && (
            <Alert severity='info' icon={<i className='ri-information-line' />}>
              {rl.linkedNoDetail ??
                'Hazard is linked. Control suggestions are only available when the full risk record is loaded.'}
            </Alert>
          )}

          {!form.riskRegisterId && (
            <Alert severity='info' variant='outlined' icon={<i className='ri-information-line' />}>
              {rl.skipHint ?? 'Skipping this step is fine — you can add controls manually in the next step.'}
            </Alert>
          )}
        </Box>
      </Paper>
    </Box>
  )
}

export default HazardStepRiskLink
