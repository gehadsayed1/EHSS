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

// Type Imports
import type { ChemicalRiskData } from '../types'

// ─── Types ────────────────────────────────────────────────────────────────────

type ChemicalRiskFormProps = {
  formData: Partial<ChemicalRiskData>
  onInputChange: (
    field: string
  ) => (event: React.ChangeEvent<HTMLInputElement> | { target: { value: string; name?: string } }) => void
}

type SdsSection = {
  number: number
  title: string
  field: keyof ChemicalRiskData
  icon: string
  colorKey: 'primary' | 'error' | 'warning' | 'info' | 'success' | 'secondary' | 'text'
  tooltip: string
  placeholder: string
  helperText: string
}

// ─── SDS Section Definitions ─────────────────────────────────────────────────

const SDS_SECTIONS: SdsSection[] = [
  {
    number: 1,
    title: 'Identification',
    field: 'chemicalProductIdentifier',
    icon: 'ri-information-2-line',
    colorKey: 'primary',
    tooltip: 'GHS Section 1 — Product name, supplier, emergency contact',
    placeholder:
      'Specify:\n- Product name / trade name\n- Chemical name\n- Supplier name and address\n- Emergency phone number\n- Recommended use and restrictions',
    helperText: 'Product name, supplier details, emergency contact'
  },
  {
    number: 2,
    title: 'Hazard Identification',
    field: 'chemicalHazardIdentification',
    icon: 'ri-alert-line',
    colorKey: 'primary',
    tooltip: 'GHS Section 2 — Classification, signal word, hazard statements',
    placeholder:
      'Specify:\n- GHS classification (e.g. Flammable Liquid Cat. 2)\n- Signal word (Danger / Warning)\n- Hazard statements (H-codes)\n- Precautionary statements (P-codes)\n- Pictograms',
    helperText: 'GHS classification, signal word, H/P statements'
  },
  {
    number: 3,
    title: 'Composition / Information on Ingredients',
    field: 'chemicalComposition',
    icon: 'ri-flask-line',
    colorKey: 'primary',
    tooltip: 'GHS Section 3 — Chemical identity, CAS numbers, concentration',
    placeholder:
      'Specify:\n- Chemical name(s)\n- CAS number(s)\n- EC number(s)\n- Concentration or concentration range (%)\n- Impurities or stabilizing additives if relevant',
    helperText: 'Chemical identity, CAS numbers, concentration ranges'
  },
  {
    number: 4,
    title: 'First Aid Measures',
    field: 'chemicalFirstAid',
    icon: 'ri-first-aid-kit-line',
    colorKey: 'error',
    tooltip: 'GHS Section 4 — First aid by exposure route',
    placeholder:
      'Specify by route:\n- Inhalation: move to fresh air, seek medical attention if...\n- Skin contact: remove contaminated clothing, wash with water for X min\n- Eye contact: rinse with water for X min, remove contact lenses\n- Ingestion: do NOT induce vomiting, seek medical attention\n- Notes to physician',
    helperText: 'First aid by route: inhalation, skin, eyes, ingestion'
  },
  {
    number: 5,
    title: 'Fire Fighting Measures',
    field: 'chemicalFireFighting',
    icon: 'ri-fire-line',
    colorKey: 'error',
    tooltip: 'GHS Section 5 — Extinguishing media, fire hazards, firefighter PPE',
    placeholder:
      'Specify:\n- Suitable extinguishing media (e.g. CO₂, dry powder, foam)\n- Unsuitable extinguishing media\n- Flash point and auto-ignition temperature\n- Specific fire hazards (toxic combustion products)\n- Special protective equipment for firefighters',
    helperText: 'Extinguishing media, flash point, combustion hazards'
  },
  {
    number: 6,
    title: 'Accidental Release Measures',
    field: 'chemicalAccidentalRelease',
    icon: 'ri-error-warning-line',
    colorKey: 'error',
    tooltip: 'GHS Section 6 — Spill/leak procedures, containment, cleanup',
    placeholder:
      'Specify:\n- Personal precautions and PPE required\n- Environmental precautions (prevent entry to drains/waterways)\n- Containment methods\n- Cleanup procedures\n- Reference to other sections (8, 13)',
    helperText: 'Spill containment, cleanup procedures, environmental precautions'
  },
  {
    number: 7,
    title: 'Handling and Storage',
    field: 'chemicalHandlingStorage',
    icon: 'ri-store-2-line',
    colorKey: 'warning',
    tooltip: 'GHS Section 7 — Safe handling practices and storage conditions',
    placeholder:
      'Specify:\n- Safe handling precautions\n- Conditions for safe storage (temperature, humidity, light)\n- Incompatible materials to avoid storing nearby\n- Ventilation requirements\n- Container requirements',
    helperText: 'Storage conditions, incompatibilities, ventilation'
  },
  {
    number: 8,
    title: 'Exposure Controls / Personal Protection',
    field: 'chemicalExposureControls',
    icon: 'ri-shield-user-line',
    colorKey: 'warning',
    tooltip: 'GHS Section 8 — OELs, engineering controls, PPE requirements',
    placeholder:
      'Specify:\n- Occupational exposure limits (TWA / STEL / Ceiling)\n- Engineering controls (LEV, enclosure, ventilation)\n- Respiratory protection (type, filter class)\n- Hand protection (glove material, breakthrough time)\n- Eye/face protection\n- Skin/body protection',
    helperText: 'OELs (TWA/STEL), PPE requirements, engineering controls'
  },
  {
    number: 9,
    title: 'Physical and Chemical Properties',
    field: 'chemicalPhysicalProperties',
    icon: 'ri-test-tube-line',
    colorKey: 'info',
    tooltip: 'GHS Section 9 — Physical state, boiling point, flash point, etc.',
    placeholder:
      'Specify:\n- Physical state (solid / liquid / gas)\n- Color and odor\n- Boiling point / melting point\n- Flash point\n- Vapor pressure and density\n- Solubility in water\n- pH\n- Relative density',
    helperText: 'Physical state, boiling/flash point, solubility, pH'
  },
  {
    number: 10,
    title: 'Stability and Reactivity',
    field: 'chemicalStabilityReactivity',
    icon: 'ri-pulse-line',
    colorKey: 'info',
    tooltip: 'GHS Section 10 — Reactivity, stability, hazardous decomposition',
    placeholder:
      'Specify:\n- Chemical stability (stable / unstable under normal conditions)\n- Conditions to avoid (heat, moisture, light, shock)\n- Incompatible materials\n- Hazardous decomposition products\n- Possibility of hazardous reactions',
    helperText: 'Stability conditions, incompatible materials, decomposition products'
  },
  {
    number: 11,
    title: 'Toxicological Information',
    field: 'chemicalToxicologicalInfo',
    icon: 'ri-heart-pulse-line',
    colorKey: 'success',
    tooltip: 'GHS Section 11 — Acute/chronic toxicity, routes of exposure',
    placeholder:
      'Specify:\n- Acute toxicity (LD50 / LC50 values)\n- Skin corrosion / irritation\n- Serious eye damage / irritation\n- Respiratory or skin sensitization\n- Carcinogenicity / mutagenicity / reproductive toxicity\n- STOT (single / repeated exposure)\n- Aspiration hazard',
    helperText: 'LD50/LC50, carcinogenicity, STOT, sensitization'
  },
  {
    number: 12,
    title: 'Ecological Information',
    field: 'chemicalEcologicalInfo',
    icon: 'ri-leaf-line',
    colorKey: 'success',
    tooltip: 'GHS Section 12 — Aquatic toxicity, persistence, bioaccumulation',
    placeholder:
      'Specify:\n- Aquatic toxicity (LC50 / EC50 for fish, daphnia, algae)\n- Persistence and degradability (BOD, COD, biodegradation %)\n- Bioaccumulative potential (log Kow, BCF)\n- Mobility in soil\n- Other adverse effects (ozone depletion, GWP)',
    helperText: 'Aquatic toxicity, biodegradability, bioaccumulation'
  },
  {
    number: 13,
    title: 'Disposal Considerations',
    field: 'chemicalDisposal',
    icon: 'ri-delete-bin-line',
    colorKey: 'secondary',
    tooltip: 'GHS Section 13 — Waste disposal methods and regulations',
    placeholder:
      'Specify:\n- Waste treatment methods\n- Applicable waste codes (EWC / local regulation)\n- Disposal precautions\n- Contaminated packaging disposal\n- Do NOT dispose via drain or municipal waste',
    helperText: 'Waste codes, disposal methods, packaging disposal'
  },
  {
    number: 14,
    title: 'Transport Information',
    field: 'chemicalTransportInfo',
    icon: 'ri-truck-line',
    colorKey: 'secondary',
    tooltip: 'GHS Section 14 — UN number, proper shipping name, hazard class',
    placeholder:
      'Specify:\n- UN number\n- UN proper shipping name\n- Transport hazard class(es)\n- Packing group (I / II / III)\n- Environmental hazards (marine pollutant)\n- Special precautions for user\n- Applicable regulations (ADR / IMDG / IATA)',
    helperText: 'UN number, shipping name, packing group, ADR/IMDG/IATA'
  },
  {
    number: 15,
    title: 'Regulatory Information',
    field: 'chemicalRegulatoryInfo',
    icon: 'ri-government-line',
    colorKey: 'secondary',
    tooltip: 'GHS Section 15 — Safety, health, and environmental regulations',
    placeholder:
      'Specify:\n- Applicable national/regional regulations\n- REACH registration status\n- Substance listed on any restricted/prohibited lists\n- Chemical safety assessment performed (yes/no)',
    helperText: 'REACH, national regulations, restricted substance lists'
  },
  {
    number: 16,
    title: 'Other Information',
    field: 'chemicalOtherInfo',
    icon: 'ri-more-line',
    colorKey: 'text',
    tooltip: 'GHS Section 16 — Revision date, abbreviations, references',
    placeholder:
      'Specify:\n- Date of preparation / last revision\n- List of H-statements in full\n- Key abbreviations used\n- Data sources and references\n- Disclaimer',
    helperText: 'Revision date, abbreviations, references, disclaimer'
  }
]

// ─── Color resolver ───────────────────────────────────────────────────────────

function useSectionColor(colorKey: SdsSection['colorKey'], theme: Theme) {
  if (colorKey === 'text') return theme.palette.text.secondary
  return (theme.palette[colorKey] as { main: string }).main
}

// ─── Progress bar ─────────────────────────────────────────────────────────────

function countFilled(formData: Partial<ChemicalRiskData>): number {
  return SDS_SECTIONS.filter(s => {
    const val = formData[s.field]
    return typeof val === 'string' && val.trim().length > 0
  }).length
}

// ─── Single SDS Accordion Section ────────────────────────────────────────────

type SdsSectionProps = {
  section: SdsSection
  value: string
  expanded: boolean
  onToggle: () => void
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
}

const SdsSectionAccordion = ({ section, value, expanded, onToggle, onChange }: SdsSectionProps) => {
  const theme = useTheme()
  const color = useSectionColor(section.colorKey, theme)
  const isFilled = value.trim().length > 0
  const numLabel = String(section.number).padStart(2, '0')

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
          <i className={section.icon} style={{ fontSize: 18 }} />
        </Box>

        {/* Title */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography
            variant='body1'
            fontWeight={600}
            sx={{ color: expanded ? color : 'text.primary', transition: 'color 0.2s' }}
            noWrap
          >
            {section.title}
          </Typography>
        </Box>

        {/* Filled indicator */}
        {isFilled && (
          <Tooltip title='Section completed'>
            <Box sx={{ color: 'success.main', display: 'flex', alignItems: 'center', flexShrink: 0 }}>
              <i className='ri-checkbox-circle-fill' style={{ fontSize: 18 }} />
            </Box>
          </Tooltip>
        )}

        {/* Tooltip hint */}
        <Tooltip title={section.tooltip} placement='left'>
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
          label={section.title}
          value={value}
          onChange={onChange}
          placeholder={section.placeholder}
          helperText={section.helperText}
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
  const [expandedSection, setExpandedSection] = useState<number>(1)

  const filledCount = useMemo(() => countFilled(formData), [formData])
  const progressPct = Math.round((filledCount / SDS_SECTIONS.length) * 100)

  const handleToggle = (num: number) => {
    setExpandedSection(prev => (prev === num ? -1 : num))
  }

  const handleSelectChange = (field: string) => (event: { target: { value: string } }) => {
    onInputChange(field)({ target: { value: event.target.value, name: field } })
  }

  return (
    <Box>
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
            SDS Completion
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant='body2' color='text.secondary'>
              {filledCount} / {SDS_SECTIONS.length} sections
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
          {[
            { label: 'Identity (1–3)', color: 'primary.main' },
            { label: 'Emergency (4–6)', color: 'error.main' },
            { label: 'Handling (7–8)', color: 'warning.main' },
            { label: 'Technical (9–10)', color: 'info.main' },
            { label: 'Health/Env (11–12)', color: 'success.main' },
            { label: 'Compliance (13–15)', color: 'secondary.main' },
            { label: 'Misc (16)', color: 'text.secondary' }
          ].map(cat => (
            <Box key={cat.label} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: cat.color, flexShrink: 0 }} />
              <Typography variant='caption' color='text.secondary'>
                {cat.label}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>

      {/* ── SDS Sections ── */}
      {SDS_SECTIONS.map(section => (
        <SdsSectionAccordion
          key={section.number}
          section={section}
          value={(formData[section.field] as string) || ''}
          expanded={expandedSection === section.number}
          onToggle={() => handleToggle(section.number)}
          onChange={e => onInputChange(section.field as string)(e)}
        />
      ))}

      {/* ── SDS File URL ── */}
      <Box sx={{ mt: 2, mb: 3 }}>
        <TextField
          fullWidth
          label='SDS Document URL'
          value={formData.chemicalSdsFileUrl || ''}
          onChange={e => onInputChange('chemicalSdsFileUrl')(e)}
          placeholder='https://example.com/sds/product-name.pdf'
          helperText='Link to the official SDS PDF document'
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
        Risk Management Details
      </Typography>

      <Grid container spacing={3}>
        <Grid size={{ xs: 12 }}>
          <TextField
            fullWidth
            multiline
            minRows={3}
            label='Required Controls (English)'
            value={formData.requiredControls || ''}
            onChange={e => onInputChange('requiredControls')(e)}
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
        <Grid size={{ xs: 12 }}>
          <TextField
            fullWidth
            multiline
            minRows={3}
            label='Required Controls (Arabic)'
            value={formData.requiredControlsAr || ''}
            onChange={e => onInputChange('requiredControlsAr')(e)}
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
          <TextField
            fullWidth
            type='date'
            label='Implementation Due Date'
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
              Status
            </InputLabel>
            <Select
              labelId='chem-status-label'
              value={formData.status !== undefined && formData.status !== '' ? String(formData.status) : ''}
              onChange={handleSelectChange('status')}
              label='Status'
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
