'use client'

import { Box, Typography } from '@mui/material'

import type { AnatomyNodeId } from '@/anatomy/anatomyTree'

type FootRegion = {
  id: AnatomyNodeId
  labelEn: string
  labelAr: string
}

function makeRegions(side: 'left' | 'right'): FootRegion[] {
  const prefix = `foot`

  const toes: FootRegion[] = [
    { id: `${prefix}.big-toe.${side}`, labelEn: 'Big Toe', labelAr: 'إصبع القدم الكبير' },
    { id: `${prefix}.2nd-toe.${side}`, labelEn: '2nd Toe', labelAr: 'الإصبع الثاني' },
    { id: `${prefix}.3rd-toe.${side}`, labelEn: '3rd Toe', labelAr: 'الإصبع الثالث' },
    { id: `${prefix}.4th-toe.${side}`, labelEn: '4th Toe', labelAr: 'الإصبع الرابع' },
    { id: `${prefix}.pinky-toe.${side}`, labelEn: 'Pinky Toe', labelAr: 'إصبع القدم الصغير' },
  ]

  const body: FootRegion[] = [
    { id: `${prefix}.ball.${side}`, labelEn: 'Ball', labelAr: 'مشط القدم' },
    { id: `${prefix}.arch.${side}`, labelEn: 'Arch', labelAr: 'قوس القدم' },
    { id: `${prefix}.heel.${side}`, labelEn: 'Heel', labelAr: 'الكعب' },
  ]

  return [...toes, ...body]
}

type FootMapProps = {
  side: 'left' | 'right'
  selectedIds: Set<AnatomyNodeId>
  onToggle: (id: AnatomyNodeId) => void
  isArabic?: boolean
}

const FootMap = ({ side, selectedIds, onToggle, isArabic }: FootMapProps) => {
  const regions = makeRegions(side)

  const isSelected = (id: AnatomyNodeId) => selectedIds.has(id)

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, p: 4 }}>
      <Typography variant='subtitle1' fontWeight={700}>
        {isArabic
          ? `القدم ${side === 'left' ? 'اليسرى' : 'اليمنى'}`
          : `${side === 'left' ? 'Left' : 'Right'} Foot`}
      </Typography>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, justifyContent: 'center', mt: 2 }}>
        {regions.map(region => (
          <Box
            key={region.id}
            onClick={() => onToggle(region.id)}
            sx={{
              px: 1.5,
              py: 0.5,
              borderRadius: '12px',
              fontSize: '0.75rem',
              cursor: 'pointer',
              bgcolor: isSelected(region.id) ? 'primary.main' : 'action.hover',
              color: isSelected(region.id) ? 'primary.contrastText' : 'text.primary',
              border: '1px solid',
              borderColor: isSelected(region.id) ? 'primary.main' : 'divider',
              '&:hover': { opacity: 0.8 },
            }}
          >
            {isArabic ? region.labelAr : region.labelEn}
          </Box>
        ))}
      </Box>
    </Box>
  )
}

export default FootMap
