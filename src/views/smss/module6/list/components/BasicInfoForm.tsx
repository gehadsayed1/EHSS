import { useState, useEffect } from 'react'


// MUI Imports
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField'
import FormControl from '@mui/material/FormControl'
import InputLabel from '@mui/material/InputLabel'
import Select from '@mui/material/Select'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'

import { useRiskTranslations } from '@/hooks/useRiskTranslations'

// Hazard Icons Imports
import { getHazardIconOptions, getHazardIconByClass, hazardIcons } from '@/data/hazardIcons'

// Type Imports
import type { BaseRiskData } from '../types'
import type { Department } from '@/server/queries/lookupQueries'
import type { User } from '@/services/usersService'

type BasicInfoFormProps = {
  formData: BaseRiskData
  onInputChange: (
    field: string
  ) => (event: React.ChangeEvent<HTMLInputElement> | { target: { value: string; name?: string } }) => void
  departments?: Department[]
  users?: User[]
}

const BasicInfoForm = ({ formData, onInputChange }: BasicInfoFormProps) => {
  const t = useRiskTranslations()

  const deriveClassFromUrl = (url: string | undefined): string => {
    if (!url) return ''
    const match = hazardIcons.find(i => i.link === url)

    
return match?.class ?? ''
  }

  const [selectedHazardClass, setSelectedHazardClass] = useState<string>(() =>
    deriveClassFromUrl(formData.hazardIconUrl)
  )

  useEffect(() => {
    setSelectedHazardClass(deriveClassFromUrl(formData.hazardIconUrl))
  }, [formData.hazardIconUrl])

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

  const handleHazardIconChange = (event: { target: { value: string } }) => {
    const iconClass = event.target.value
    const selectedIcon = getHazardIconByClass(iconClass)

    if (selectedIcon) {
      setSelectedHazardClass(iconClass)
      onInputChange('hazardIcon')({ target: { value: selectedIcon.icon, name: 'hazardIcon' } })
      onInputChange('hazardIconUrl')({ target: { value: selectedIcon.link, name: 'hazardIconUrl' } })
    }
  }

  const hazardIconOptions = getHazardIconOptions()

  const SectionHeader = ({
    icon,
    color,
    title,
    subtitle
  }: {
    icon: string
    color: string
    title: string
    subtitle: string
  }) => (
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

  return (
    <Grid container spacing={2}>
      {/* ── Page heading ── */}
      <Grid size={{ xs: 12 }}>
        <Box sx={{ textAlign: 'center', mb: 2 }}>
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 52,
              height: 52,
              borderRadius: '14px',
              bgcolor: 'primary.lighter',
              mb: 2
            }}
          >
            <i className='ri-file-list-3-line' style={{ fontSize: 26, color: 'var(--mui-palette-primary-main)' }} />
          </Box>
          <Typography variant='h5' fontWeight={700} gutterBottom>
            {t?.form?.basicInfo?.sectionRiskIdentityTitle ?? 'Basic Information'}
          </Typography>
          <Typography variant='body1' color='text.secondary' sx={{ maxWidth: 480, mx: 'auto' }}>
            {t?.form?.basicInfo?.sectionRiskIdentitySubtitle ?? 'Title and description of the risk in both languages'}
          </Typography>
        </Box>
      </Grid>

      {/* ── Risk Identity fields ── */}
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField
          fullWidth
          label={t?.form?.review?.titleEn ?? 'Title (English)'}
          value={formData.title}
          onChange={e => onInputChange('title')(e)}
          required
          sx={fieldSx}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField
          fullWidth
          label={t?.form?.review?.titleAr ?? 'Title (Arabic)'}
          value={formData.titleAr}
          onChange={e => onInputChange('titleAr')(e)}
          sx={fieldSx}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField
          fullWidth
          label={t?.form?.review?.descriptionEn ?? 'Description (English)'}
          multiline
          rows={2}
          value={formData.description}
          onChange={e => onInputChange('description')(e)}
          sx={fieldSx}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField
          fullWidth
          label={t?.form?.review?.descriptionAr ?? 'Description (Arabic)'}
          multiline
          rows={2}
          value={formData.descriptionAr}
          onChange={e => onInputChange('descriptionAr')(e)}
          sx={fieldSx}
        />
      </Grid>

      {/* ── Hazard Classification ── */}
      <Grid size={{ xs: 12 }}>
        <SectionHeader
          icon='ri-alert-line'
          color='warning'
          title={t?.form?.basicInfo?.hazardIconSection ?? 'Hazard Classification'}
          subtitle={t?.form?.basicInfo?.sectionHazardSubtitle ?? 'Select the hazard classification icon for this risk'}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <FormControl fullWidth>
          <InputLabel id='hazard-icon-select'>{t?.form?.basicInfo?.selectHazardIcon}</InputLabel>
          <Select
            fullWidth
            id='hazard-icon-select'
            value={selectedHazardClass}
            onChange={handleHazardIconChange}
            label={t?.form?.basicInfo?.selectHazardIcon}
            labelId='hazard-icon-select'
            sx={fieldSx}
          >
            {hazardIconOptions.map(option => (
              <MenuItem key={option.value} value={option.value}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Typography sx={{ fontSize: '1.5rem' }}>{option.icon}</Typography>
                  <Box>
                    <Typography variant='body1'>{option.label}</Typography>
                    <Typography variant='body2' color='text.secondary'>
                      {t?.form?.basicInfo?.hazardIconClass?.replace('{value}', option.value)}
                    </Typography>
                  </Box>
                </Box>
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        {formData.hazardIconUrl ? (
          <Card
            sx={{
              borderRadius: '14px',
              border: '1px solid',
              borderColor: 'divider',
              boxShadow: 'none',
              overflow: 'hidden',
              transition: 'all 0.3s ease-in-out',
              bgcolor: 'background.paper',
              '&:hover': { boxShadow: '0 4px 16px rgba(0,0,0,0.15)', transform: 'translateY(-2px)' }
            }}
          >
            <CardContent sx={{ p: 0 }}>
              <Stack direction='row' spacing={2} sx={{ p: 2.5 }}>
                <Box
                  sx={{
                    width: 80,
                    height: 80,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: 'action.hover',
                    borderRadius: '14px',
                    border: '2px dashed',
                    borderColor: 'divider',
                    overflow: 'hidden',
                    flexShrink: 0
                  }}
                >
                  <img
                    src={formData.hazardIconUrl}
                    alt='Hazard Icon Preview'
                    style={{ maxWidth: '80%', maxHeight: '80%', objectFit: 'contain' }}
                    onError={e => {
                      const tgt = e.target as HTMLImageElement

                      tgt.style.display = 'none'
                      const p = tgt.parentElement

                      if (p) {
                        const f = document.createElement('div')

                        f.style.fontSize = '2rem'
                        f.style.display = 'flex'
                        f.style.alignItems = 'center'
                        f.style.justifyContent = 'center'
                        f.style.width = '100%'
                        f.style.height = '100%'
                        f.textContent = getHazardIconByClass(selectedHazardClass)?.icon || 'H'
                        p.appendChild(f)
                      }
                    }}
                  />
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant='subtitle1' sx={{ mb: 1, fontWeight: 700, color: 'warning.main' }}>
                    {t?.form?.basicInfo?.hazardIconPreviewTitle ?? 'Hazard Preview'}
                  </Typography>
                  <Chip
                    label={selectedHazardClass || t?.form?.basicInfo?.notSelected}
                    size='small'
                    variant='outlined'
                    color='warning'
                    sx={{ fontWeight: 600, mb: 1 }}
                  />
                  <Typography
                    variant='caption'
                    color='text.secondary'
                    sx={{ display: 'block', wordBreak: 'break-all', fontFamily: 'monospace' }}
                  >
                    {formData.hazardIconUrl}
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        ) : (
          <Box
            sx={{
              p: 3,
              border: '2px dashed',
              borderColor: 'divider',
              borderRadius: '14px',
              textAlign: 'center',
              bgcolor: 'action.hover',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Typography variant='body1' color='text.secondary'>
              {t?.form?.basicInfo?.selectHazardPreview}
            </Typography>
          </Box>
        )}
      </Grid>
    </Grid>
  )
}

export default BasicInfoForm
