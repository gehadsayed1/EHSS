'use client'

import { Box, Typography } from '@mui/material'

import type { AnatomyNodeId } from '@/anatomy/anatomyTree'

type HandRegion = {
  id: AnatomyNodeId
  labelEn: string
  labelAr: string
}

function makeRegions(side: 'left' | 'right'): HandRegion[] {
  const prefix = 'hand'

  return [
    { id: `${prefix}.thumb.${side}`, labelEn: 'Thumb', labelAr: 'الإبهام' },
    { id: `${prefix}.index-finger.${side}`, labelEn: 'Index Finger', labelAr: 'السبابة' },
    { id: `${prefix}.middle-finger.${side}`, labelEn: 'Middle Finger', labelAr: 'الوسطى' },
    { id: `${prefix}.ring-finger.${side}`, labelEn: 'Ring Finger', labelAr: 'البنصر' },
    { id: `${prefix}.pinky.${side}`, labelEn: 'Pinky', labelAr: 'الخنصر' },
    { id: `${prefix}.palm.${side}`, labelEn: 'Palm', labelAr: 'راحة اليد' },
    { id: `${prefix}.wrist.${side}`, labelEn: 'Wrist', labelAr: 'الرسغ' },
  ]
}

type HandMapProps = {
  side: 'left' | 'right'
  selectedIds: Set<AnatomyNodeId>
  onToggle: (id: AnatomyNodeId) => void
  isArabic?: boolean
}

const HandMap = ({ side, selectedIds, onToggle, isArabic }: HandMapProps) => {
  const regions = makeRegions(side)

  const isSelected = (id: AnatomyNodeId) => selectedIds.has(id)

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, p: 4 }}>
      <Typography variant='subtitle1' fontWeight={700}>
        {isArabic
          ? `اليد ${side === 'left' ? 'اليسرى' : 'اليمنى'}`
          : `${side === 'left' ? 'Left' : 'Right'} Hand`}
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

export default HandMap
