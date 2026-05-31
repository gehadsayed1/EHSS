'use client'

import { Dialog, DialogTitle, DialogContent, IconButton, Typography, Box } from '@mui/material'

import type { AnatomyNodeId, ZoomType } from '@/anatomy/anatomyTree'
import FaceMap from './FaceMap'
import HandMap from './HandMap'
import FootMap from './FootMap'

type ZoomModalProps = {
  open: boolean
  zoomType: ZoomType | null
  side: 'left' | 'right'
  selectedIds: Set<AnatomyNodeId>
  onToggle: (id: AnatomyNodeId) => void
  onClose: () => void
  isArabic?: boolean
}

function zoomLabel(type: ZoomType, side: 'left' | 'right', isArabic?: boolean): string {
  switch (type) {
    case 'face':
      return isArabic ? 'خريطة الوجه - تكبير' : 'Face Map - Zoom'
    case 'hand':
      return isArabic
        ? `خريطة اليد ${side === 'left' ? 'اليسرى' : 'اليمنى'} - تكبير`
        : `${side === 'left' ? 'Left' : 'Right'} Hand Map - Zoom`
    case 'foot':
      return isArabic
        ? `خريطة القدم ${side === 'left' ? 'اليسرى' : 'اليمنى'} - تكبير`
        : `${side === 'left' ? 'Left' : 'Right'} Foot Map - Zoom`
    default:
      return ''
  }
}

function zoomBreadcrumb(type: ZoomType, isArabic?: boolean): string {
  switch (type) {
    case 'face':
      return isArabic ? 'الوجه' : 'Face'
    case 'hand':
      return isArabic ? 'اليد' : 'Hand'
    case 'foot':
      return isArabic ? 'القدم' : 'Foot'
    default:
      return ''
  }
}

const ZoomModal = ({ open, zoomType, side, selectedIds, onToggle, onClose, isArabic }: ZoomModalProps) => {
  return (
    <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 2, pb: 0 }}>
        <IconButton onClick={onClose} size='small' sx={{ mr: 1 }}>
          <i className='ri-arrow-left-line' />
        </IconButton>
        <Box>
          <Typography variant='caption' color='text.secondary'>
            {isArabic ? 'الجسم' : 'Body'} &rsaquo; {zoomType ? zoomBreadcrumb(zoomType, isArabic) : ''}
          </Typography>
          <Typography variant='h6' fontWeight={700}>
            {zoomType ? zoomLabel(zoomType, side, isArabic) : ''}
          </Typography>
        </Box>
      </DialogTitle>
      <DialogContent sx={{ pt: 2 }}>
        {zoomType === 'face' && (
          <FaceMap selectedIds={selectedIds} onToggle={onToggle} isArabic={isArabic} />
        )}
        {zoomType === 'hand' && (
          <HandMap side={side} selectedIds={selectedIds} onToggle={onToggle} isArabic={isArabic} />
        )}
        {zoomType === 'foot' && (
          <FootMap side={side} selectedIds={selectedIds} onToggle={onToggle} isArabic={isArabic} />
        )}
      </DialogContent>
    </Dialog>
  )
}

export default ZoomModal
