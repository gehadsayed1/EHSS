'use client'

// React Imports
import { useState, useMemo } from 'react'

// MUI Imports
import Accordion from '@mui/material/Accordion'
import AccordionSummary from '@mui/material/AccordionSummary'
import AccordionDetails from '@mui/material/AccordionDetails'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Divider from '@mui/material/Divider'
import FormControl from '@mui/material/FormControl'
import Grid from '@mui/material/Grid'
import InputLabel from '@mui/material/InputLabel'
import LinearProgress from '@mui/material/LinearProgress'
import MenuItem from '@mui/material/MenuItem'
import Select from '@mui/material/Select'
import TextField from '@mui/material/TextField'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { alpha, useTheme } from '@mui/material/styles'
import type { Theme } from '@mui/material/styles'

// Enum Imports
import { RiskStatus } from '@/types/risk/enums'

// Translation Imports
import { useRiskTranslations } from '@/hooks/useRiskTranslations'

// Type Imports
import type { ChemicalRiskData } from '../types'

// ─── Types ────────────────────────────────────────────────────────────────────

type ChemicalRiskFormProps = {
  formData: Partial<ChemicalRiskData>
  onInputChange: (
    field: string
  ) => (event: React.ChangeEvent<HTMLInputElement> | { target: { value: string; name?: string } }) => void
}

type SdsSectionDef = {
  number: number
  field: keyof ChemicalRiskData
  icon: string
  colorKey: 'primary' | 'error' | 'warning' | 'info' | 'success' | 'secondary' | 'text'
}

// ─── Static SDS Section Definitions (no translatable strings here) ────────────

const SDS_SECTION_DEFS: SdsSectionDef[] = [
  { number: 1, field: 'chemicalProductIdentifier', icon: 'ri-information-2-line', colorKey: 'primary' },
  { number: 2, field: 'chemicalHazardIdentification', icon: 'ri-alert-line', colorKey: 'primary' },
  { number: 3, field: 'chemicalComposition', icon: 'ri-flask-line', colorKey: 'primary' },
  { number: 4, field: 'chemicalFirstAid', icon: 'ri-first-aid-kit-line', colorKey: 'error' },
  { number: 5, field: 'chemicalFireFighting', icon: 'ri-fire-line', colorKey: 'error' },
  { number: 6, field: 'chemicalAccidentalRelease', icon: 'ri-error-warning-line', colorKey: 'error' },
  { number: 7, field: 'chemicalHandlingStorage', icon: 'ri-store-2-line', colorKey: 'warning' },
  { number: 8, field: 'chemicalExposureControls', icon: 'ri-shield-user-line', colorKey: 'warning' },
  { number: 9, field: 'chemicalPhysicalProperties', icon: 'ri-test-tube-line', colorKey: 'info' },
  { number: 10, field: 'chemicalStabilityReactivity', icon: 'ri-pulse-line', colorKey: 'info' },
  { number: 11, field: 'chemicalToxicologicalInfo', icon: 'ri-heart-pulse-line', colorKey: 'success' },
  { number: 12, field: 'chemicalEcologicalInfo', icon: 'ri-leaf-line', colorKey: 'success' },
  { number: 13, field: 'chemicalDisposal', icon: 'ri-delete-bin-line', colorKey: 'secondary' },
  { number: 14, field: 'chemicalTransportInfo', icon: 'ri-truck-line', colorKey: 'secondary' },
  { number: 15, field: 'chemicalRegulatoryInfo', icon: 'ri-government-line', colorKey: 'secondary' },
  { number: 16, field: 'chemicalOtherInfo', icon: 'ri-more-line', colorKey: 'text' }
]

// ─── Color resolver ───────────────────────────────────────────────────────────

function useSectionColor(colorKey: SdsSectionDef['colorKey'], theme: Theme) {
  if (colorKey === 'text') return theme.palette.text.secondary
  return (theme.palette[colorKey] as { main: string }).main
}

// ─── Progress bar ─────────────────────────────────────────────────────────────

function countFilled(formData: Partial<ChemicalRiskData>): number {
  return SDS_SECTION_DEFS.filter(s => {
    const val = formData[s.field]
    return typeof val === 'string' && val.trim().length > 0
  }).length
}

// ─── Single SDS Accordion Section ────────────────────────────────────────────

type SdsSectionProps = {
  def: SdsSectionDef
  title: string
  tooltip: string
  placeholder: string
  helperText: string
  sectionCompletedLabel: string
  value: string
  expanded: boolean
  onToggle: () => void
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
}

const SdsSectionAccordion = ({
  def,
  title,
  tooltip,
  placeholder,
  helperText,
  sectionCompletedLabel,
  value,
  expanded,
  onToggle,
  onChange
}: SdsSectionProps) => {
  const theme = useTheme()
  const color = useSectionColor(def.colorKey, theme)
  const isFilled = value.trim().length > 0
  const numLabel = String(def.number).padStart(2, '0')

  return (
    <Accordion
      expanded={expanded}
      onChange={onToggle}
      elevation={0}
      sx={{
        border: '1px solid',
        borderColor: expanded ? color : 'divider',
        borderLeft: `4px solid ${color}`,
        borderRadius: '8px !important',
        mb: 1.5,
        transition: 'border-color 0.2s',
        '&:before': { display: 'none' },
        '&.Mui-expanded': { mt: 0 },
        bgcolor: expanded ? alpha(color, 0.03) : 'background.paper'
      }}
    >
      <AccordionSummary
        expandIcon={<i className='ri-arrow-down-s-line' style={{ fontSize: 20, color }} />}
        sx={{
          px: 2.5,
          minHeight: 56,
          '& .MuiAccordionSummary-content': { my: '12px', alignItems: 'center', gap: 1.5 }
        }}
      >
        {/* Section number badge */}
        <Chip
          label={numLabel}
          size='small'
          sx={{
            bgcolor: alpha(color, 0.12),
            color,
            fontWeight: 700,
            fontSize: '0.72rem',
            height: 24,
            minWidth: 36,
            flexShrink: 0
          }}
        />

        {/* Icon */}
        <Box sx={{ color, flexShrink: 0, display: 'flex', alignItems: 'center' }}>
          <i className={def.icon} style={{ fontSize: 18 }} />
        </Box>

        {/* Title */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            variant='body1'
            fontWeight={600}
            sx={{ color: expanded ? color : 'text.primary', transition: 'color 0.2s' }}
            noWrap
          >
            {title}
          </Typography>
        </Box>

        {/* Filled indicator */}
        {isFilled && (
          <Tooltip title={sectionCompletedLabel}>
            <Box sx={{ color: 'success.main', display: 'flex', alignItems: 'center', flexShrink: 0 }}>
              <i className='ri-checkbox-circle-fill' style={{ fontSize: 18 }} />
            </Box>
          </Tooltip>
        )}

        {/* Tooltip hint */}
        <Tooltip title={tooltip} placement='left'>
          <Box
            sx={{ color: 'text.disabled', display: 'flex', alignItems: 'center', flexShrink: 0, cursor: 'help' }}
            onClick={e => e.stopPropagation()}
          >
            <i className='ri-question-line' style={{ fontSize: 16 }} />
          </Box>
        </Tooltip>
      </AccordionSummary>

      <AccordionDetails sx={{ px: 2.5, pb: 2.5, pt: 0 }}>
        <TextField
          fullWidth
          multiline
          minRows={4}
          variant='outlined'
          label={title}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          helperText={helperText}
          InputLabelProps={{ shrink: true }}
          sx={{
            mt: 1,
            '& .MuiOutlinedInput-root': {
              borderRadius: '8px',
              '& fieldset': { borderColor: 'divider' },
              '&:hover fieldset': { borderColor: color },
              '&.Mui-focused fieldset': { borderColor: color }
            },
            '& .MuiInputLabel-root.Mui-focused': { color },
            '& .MuiFormHelperText-root': { color: 'text.secondary', mt: 0.75 }
          }}
        />
      </AccordionDetails>
    </Accordion>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

const ChemicalRiskForm = ({ formData, onInputChange }: ChemicalRiskFormProps) => {
  const t = useRiskTranslations()
  const chemical = t?.form?.chemical

  const [expandedSection, setExpandedSection] = useState<number>(1)

  const filledCount = useMemo(() => countFilled(formData), [formData])
  const progressPct = Math.round((filledCount / SDS_SECTION_DEFS.length) * 100)

  const handleToggle = (num: number) => {
    setExpandedSection(prev => (prev === num ? -1 : num))
  }

  const handleSelectChange = (field: string) => (event: { target: { value: string } }) => {
    onInputChange(field)({ target: { value: event.target.value, name: field } })
  }

  const categories = [
    { key: 'identity', color: 'primary.main' },
    { key: 'emergency', color: 'error.main' },
    { key: 'handling', color: 'warning.main' },
    { key: 'technical', color: 'info.main' },
    { key: 'healthEnv', color: 'success.main' },
    { key: 'compliance', color: 'secondary.main' },
    { key: 'misc', color: 'text.secondary' }
  ]

  return (
    <Box>
      {/* ── Page heading ── */}
      <Box sx={{ textAlign: 'center', mb: 4 }}>
        <Box
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 64,
            height: 64,
            borderRadius: '14px',
            bgcolor: 'warning.lighter',
            mb: 2
          }}
        >
          <i className='ri-flask-line' style={{ fontSize: 34, color: 'var(--mui-palette-warning-main)' }} />
        </Box>
        <Typography variant='h4' fontWeight={700} gutterBottom>
          {chemical?.riskManagementDetails ?? 'Chemical Details'}
        </Typography>
        <Typography variant='body1' color='text.secondary' sx={{ maxWidth: 480, mx: 'auto' }}>
          {t?.form?.type?.chemicalDesc ?? 'Assess chemical hazards, safety measures, and regulatory compliance'}
        </Typography>
      </Box>

      {/* ── Progress Header ── */}
      <Box
        sx={{
          mb: 3,
          p: 2,
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 2,
          bgcolor: 'background.paper'
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
          <Typography variant='body2' fontWeight={600} color='text.primary'>
            {chemical?.sdsCompletion ?? 'SDS Completion'}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant='body2' color='text.secondary'>
              {chemical?.sdsSections
                ? chemical.sdsSections
                    .replace('{filled}', String(filledCount))
                    .replace('{total}', String(SDS_SECTION_DEFS.length))
                : `${filledCount} / ${SDS_SECTION_DEFS.length} sections`}
            </Typography>
            <Chip
              label={`${progressPct}%`}
              size='small'
              color={progressPct === 100 ? 'success' : progressPct >= 50 ? 'warning' : 'default'}
              variant='tonal'
              sx={{ fontWeight: 700, fontSize: '0.72rem' }}
            />
          </Box>
        </Box>
        <LinearProgress
          variant='determinate'
          value={progressPct}
          color={progressPct === 100 ? 'success' : progressPct >= 50 ? 'warning' : 'primary'}
          sx={{ height: 6, borderRadius: 3 }}
        />
        <Box sx={{ display: 'flex', gap: 2, mt: 1.5, flexWrap: 'wrap' }}>
          {categories.map(cat => (
            <Box key={cat.key} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: cat.color, flexShrink: 0 }} />
              <Typography variant='caption' color='text.secondary'>
                {chemical?.categories?.[cat.key] ?? cat.key}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>

      {/* ── SDS Sections ── */}
      {SDS_SECTION_DEFS.map(def => {
        const sectionTrans = chemical?.sections?.[String(def.number)]
        return (
          <SdsSectionAccordion
            key={def.number}
            def={def}
            title={sectionTrans?.title ?? `Section ${def.number}`}
            tooltip={sectionTrans?.tooltip ?? ''}
            placeholder={sectionTrans?.placeholder ?? sectionTrans?.helper ?? ''}
            helperText={sectionTrans?.helper ?? ''}
            sectionCompletedLabel={chemical?.sectionCompleted ?? 'Section completed'}
            value={(formData[def.field] as string) || ''}
            expanded={expandedSection === def.number}
            onToggle={() => handleToggle(def.number)}
            onChange={e => onInputChange(def.field as string)(e)}
          />
        )
      })}

      {/* ── SDS File URL ── */}
      <Box sx={{ mt: 2, mb: 3 }}>
        <TextField
          fullWidth
          label={chemical?.sdsFileUrl ?? 'SDS Document URL'}
          value={formData.chemicalSdsFileUrl || ''}
          onChange={e => onInputChange('chemicalSdsFileUrl')(e)}
          placeholder={chemical?.sdsFileUrlPlaceholder ?? 'https://example.com/sds/product-name.pdf'}
          helperText={chemical?.sdsFileUrlHelper ?? 'Link to the official SDS PDF document'}
          InputLabelProps={{ shrink: true }}
          slotProps={{
            input: {
              startAdornment: (
                <Box sx={{ mr: 1, color: 'text.disabled', display: 'flex' }}>
                  <i className='ri-file-pdf-line' style={{ fontSize: 18 }} />
                </Box>
              )
            }
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: '8px',
              '& fieldset': { borderColor: 'divider' },
              '&:hover fieldset': { borderColor: 'primary.main' },
              '&.Mui-focused fieldset': { borderColor: 'primary.main' }
            }
          }}
        />
      </Box>

      <Divider sx={{ my: 3 }} />

      {/* ── Risk Management Details ── */}
      <Typography variant='subtitle1' fontWeight={700} sx={{ mb: 2, color: 'text.primary' }}>
        {chemical?.riskManagementDetails ?? 'Risk Management Details'}
      </Typography>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            fullWidth
            type='date'
            label={t?.form?.implementationDueDate ?? 'Implementation Due Date'}
            value={formData.implementationDueDate || ''}
            onChange={e => onInputChange('implementationDueDate')(e)}
            InputLabelProps={{ shrink: true }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '8px',
                '& fieldset': { borderColor: 'divider' },
                '&:hover fieldset': { borderColor: 'primary.main' },
                '&.Mui-focused fieldset': { borderColor: 'primary.main' }
              }
            }}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <FormControl fullWidth>
            <InputLabel id='chem-status-label' shrink>
              {t?.form?.status ?? 'Status'}
            </InputLabel>
            <Select
              labelId='chem-status-label'
              value={formData.status !== undefined && formData.status !== '' ? String(formData.status) : ''}
              onChange={handleSelectChange('status')}
              label={t?.form?.status ?? 'Status'}
              notched
              sx={{
                borderRadius: '8px',
                '& fieldset': { borderColor: 'divider' },
                '&:hover fieldset': { borderColor: 'primary.main' },
                '&.Mui-focused fieldset': { borderColor: 'primary.main' }
              }}
            >
              {[
                { value: String(RiskStatus.Open), label: RiskStatus.getEnglishName(RiskStatus.Open) },
                { value: String(RiskStatus.InProgress), label: RiskStatus.getEnglishName(RiskStatus.InProgress) },
                { value: String(RiskStatus.Monitored), label: RiskStatus.getEnglishName(RiskStatus.Monitored) },
                { value: String(RiskStatus.Closed), label: RiskStatus.getEnglishName(RiskStatus.Closed) }
              ].map(opt => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
      </Grid>
    </Box>
  )
}

export default ChemicalRiskForm
