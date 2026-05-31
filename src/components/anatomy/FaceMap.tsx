'use client'

import { Box, Typography } from '@mui/material'

import type { AnatomyNodeId } from '@/anatomy/anatomyTree'

type FaceRegion = {
  id: AnatomyNodeId
  labelEn: string
  labelAr: string
}

const REGIONS: FaceRegion[] = [
  { id: 'face.eye.left', labelEn: 'Left Eye', labelAr: 'العين اليسرى' },
  { id: 'face.eye.right', labelEn: 'Right Eye', labelAr: 'العين اليمنى' },
  { id: 'face.nose', labelEn: 'Nose', labelAr: 'الأنف' },
  { id: 'face.mouth', labelEn: 'Mouth', labelAr: 'الفم' },
  { id: 'face.jaw', labelEn: 'Jaw', labelAr: 'الفك' },
  { id: 'face.ear.left', labelEn: 'Left Ear', labelAr: 'الأذن اليسرى' },
  { id: 'face.ear.right', labelEn: 'Right Ear', labelAr: 'الأذن اليمنى' },
]

type FaceMapProps = {
  selectedIds: Set<AnatomyNodeId>
  onToggle: (id: AnatomyNodeId) => void
  isArabic?: boolean
}

const FaceMap = ({ selectedIds, onToggle, isArabic }: FaceMapProps) => {
  const isSelected = (id: AnatomyNodeId) => selectedIds.has(id)

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, p: 4 }}>
      <Typography variant='subtitle1' fontWeight={700}>
        {isArabic ? 'الوجه' : 'Face'}
      </Typography>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, justifyContent: 'center', mt: 2 }}>
        {REGIONS.map(region => (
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

export default FaceMap
