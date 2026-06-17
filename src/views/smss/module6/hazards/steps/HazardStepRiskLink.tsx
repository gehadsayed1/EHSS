'use client'

import { useState, useRef, useCallback } from 'react'

import { useParams } from 'next/navigation'

import { Box, Typography, Autocomplete, TextField, Button, Chip, CircularProgress, Divider, Alert } from '@mui/material'

import { getRiskById } from '@/services/riskService'
import type { RiskDataType } from '@/services/riskService'
import { getRiskLookup } from '@/services/riskLookupCache'
import { ControlType } from '@/types/risk/enums'
import type { HazardFormState, HazardFormControl } from '../types'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

let _seq = 0
const uid = () => `hc${++_seq}`

type Props = {
  form: HazardFormState
  patch: (partial: Partial<HazardFormState>) => void
}

const RiskPreview = ({
  risk,
  rl,
  t,
  isAr
}: {
  risk: RiskDataType
  rl: Record<string, string>
  t: ReturnType<typeof useRiskTranslations>
  isAr: boolean
}) => (
  <Box
    sx={{
      borderRadius: '14px',
      overflow: 'hidden',
      border: '1.5px solid',
      borderColor: 'divider'
    }}
  >
    {/* Header bar */}
    <Box
      sx={{
        px: 2.5,
        py: 1.5,
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        borderBottom: '1px solid',
        borderColor: 'divider',
        bgcolor: 'action.hover'
      }}
    >
      <Box
        sx={{
          width: 32,
          height: 32,
          borderRadius: '10px',
          background: 'linear-gradient(135deg, var(--mui-palette-info-light), var(--mui-palette-info-dark))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          boxShadow: '0 2px 8px rgba(var(--mui-palette-info-mainChannel) / 0.3)'
        }}
      >
        <i className='ri-links-line' style={{ fontSize: 16, color: 'white' }} />
      </Box>
      <Typography variant='subtitle2' fontWeight={700} color='text.primary' sx={{ flex: 1 }}>
        {rl.linkedRisk ?? 'Linked Risk'}
      </Typography>
      <Chip label={risk.riskNumber} size='small' color='info' variant='tonal' sx={{ fontFamily: 'monospace' }} />
      <Chip label={t?.enums?.riskStatus?.[String(risk.status)] ?? risk.statusName} size='small' variant='outlined' />
    </Box>

    {/* Body */}
    <Box sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      <Typography variant='body2' fontWeight={600} color='text.primary'>
        {isAr && risk.titleAr ? risk.titleAr : risk.title}
      </Typography>
      {!isAr && risk.titleAr && (
        <Typography variant='caption' color='text.secondary' dir='rtl' display='block'>
          {risk.titleAr}
        </Typography>
      )}
      {risk.description && (
        <Typography variant='caption' color='text.secondary' display='block'>
          {risk.description}
        </Typography>
      )}

      <Divider />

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
  </Box>
)

const HazardStepRiskLink = ({ form, patch }: Props) => {
  const t = useRiskTranslations()
  const rl = t?.hazard?.riskLink ?? {}
  const { lang: locale } = useParams()
  const isAr = locale === 'ar'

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

  // When riskOptions hasn't loaded yet but we have a linked risk (edit mode),
  // synthesize a minimal option so the autocomplete shows the selected value.
  const linkedRiskAsOption =
    form.riskRegisterId && form.linkedRisk
      ? ({
          id: form.linkedRisk.id,
          riskNumber: form.linkedRisk.riskNumber,
          title: form.linkedRisk.title,
          titleAr: (form.linkedRisk as any).titleAr
        } as any)
      : null

  // Placeholder while the linked risk is still being fetched (riskRegisterId set, linkedRisk null)
  const placeholderOption =
    form.riskRegisterId && !form.linkedRisk ? ({ id: form.riskRegisterId, riskNumber: '…', title: '…' } as any) : null

  const currentRisk = riskOptions.find(r => r.id === form.riskRegisterId) ?? linkedRiskAsOption ?? placeholderOption
  const measureCount = form.linkedRisk?.controlMeasures?.length ?? 0

  const suggestTitle =
    measureCount === 1
      ? (rl.suggestControlsTitle ?? '{count} control measure available').replace('{count}', '1')
      : (rl.suggestControlsTitlePlural ?? '{count} control measures available').replace('{count}', String(measureCount))

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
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
            bgcolor: 'info.lighter',
            mb: 2
          }}
        >
          <i className='ri-links-line' style={{ fontSize: 26, color: 'var(--mui-palette-info-main)' }} />
        </Box>
        <Typography variant='h5' fontWeight={700} gutterBottom>
          {rl.sectionTitle ?? 'Link to Risk Register'}
        </Typography>
        <Typography variant='body1' color='text.secondary' sx={{ maxWidth: 480, mx: 'auto' }}>
          {rl.description ??
            'Linking this hazard to an existing Risk Register record enables automatic control suggestions.'}
        </Typography>
      </Box>

      {/* Section header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 2,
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
            background: 'linear-gradient(135deg, var(--mui-palette-info-light), var(--mui-palette-info-dark))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: '0 4px 12px rgba(var(--mui-palette-info-mainChannel) / 0.35)'
          }}
        >
          <i className='ri-links-line' style={{ fontSize: 18, color: 'white' }} />
        </Box>
        <Box>
          <Typography variant='h6' fontWeight={700} color='text.primary' sx={{ lineHeight: 1.2 }}>
            {rl.sectionTitle ?? 'Link to Risk Register (Optional)'}
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 0.25 }}>
            {rl.description ??
              'Linking this hazard to an existing Risk Register record enables automatic control suggestions.'}
          </Typography>
        </Box>
      </Box>

      {/* Autocomplete */}
      <Autocomplete
        options={
          riskOptions.length === 0 && (linkedRiskAsOption ?? placeholderOption)
            ? [linkedRiskAsOption ?? placeholderOption]
            : riskOptions
        }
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
                  <Typography variant='body1' fontWeight={500}>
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
            placeholder={rl.searchPlaceholder ?? 'Search by risk number or title…'}
            sx={{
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
            }}
            slotProps={{
              input: {
                ...p.InputProps,
                endAdornment: (
                  <>
                    {(risksLoading || fetchingDetail) && <CircularProgress size={16} />}
                    {p.InputProps.endAdornment}
                  </>
                )
              }
            }}
          />
        )}
      />

      {form.linkedRisk && <RiskPreview risk={form.linkedRisk} rl={rl} t={t} isAr={isAr} />}

      {form.linkedRisk && measureCount > 0 && (
        <Box
          sx={{
            p: 2,
            border: '1px dashed',
            borderColor: 'success.light',
            borderRadius: '14px',
            bgcolor: 'success.lighter',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2
          }}
        >
          <Box>
            <Typography variant='body2' fontWeight={600} color='success.dark'>
              <i className='ri-magic-line' style={{ marginInlineEnd: 6 }} />
              {suggestTitle}
            </Typography>
            <Typography variant='caption' color='text.secondary'>
              {rl.suggestControlsHint ?? 'These will be added as editable controls in the next step.'}
            </Typography>
          </Box>
          <PermissionGate permission={PERMISSIONS.HAZARDS.LINK}>
            <Button
              variant='contained'
              color='success'
              size='small'
              startIcon={<i className='ri-magic-line' />}
              onClick={suggestControls}
              sx={{ textTransform: 'none', whiteSpace: 'nowrap', borderRadius: '6px' }}
            >
              {rl.suggestControlsButton ?? 'Suggest Controls'}
            </Button>
          </PermissionGate>
        </Box>
      )}

      {form.riskRegisterId && !form.linkedRisk && !fetchingDetail && (
        <Alert severity='info' icon={<i className='ri-loader-4-line' />}>
          {rl.linkedNoDetail ?? 'Hazard is linked. Loading risk details…'}
        </Alert>
      )}
    </Box>
  )
}

export default HazardStepRiskLink
