'use client'

import { useState, useEffect } from 'react'

import { Box, Typography, Button, ButtonGroup } from '@mui/material'

import Body from "@mjcdev/react-body-highlighter"

import { useDictionary } from '@/contexts/DictionaryContext'

interface BodyMapProps {
  value?: string // Comma-separated string of selected parts
  onChange: (value: string) => void
  label?: string
}

const BodyMap = ({ value, onChange, label }: BodyMapProps) => {
  const dictionary = useDictionary()
  const [selectedParts, setSelectedParts] = useState<string[]>([])
  const [side, setSide] = useState<'front' | 'back'>('front')

  // Sync with prop value
  useEffect(() => {
    if (value) {
      if (value.startsWith('[') && value.endsWith(']')) {
        // Fallback for legacy JSON data
        try {
          const parsed = JSON.parse(value)

          if (Array.isArray(parsed)) {
            setSelectedParts(parsed)

            return
          }
        } catch (e) {}
      }

      // Handle comma-separated string
      setSelectedParts(value.split(',').filter(Boolean))
    } else {
      setSelectedParts([])
    }
  }, [value])

  const handleClick = (bodyPart: any, clickedSide?: string) => {
    const slug = bodyPart.slug
    const sideInfo = clickedSide || bodyPart.side

    if (!slug) return

    // Use library's detected side if available, otherwise just use slug
    let part = slug

    if (sideInfo && !part.startsWith('left-') && !part.startsWith('right-')) {
      part = `${sideInfo}-${part}`
    }

    const updated = selectedParts.includes(part)
      ? selectedParts.filter(p => p !== part)
      : [...selectedParts, part]

    setSelectedParts(updated)
    onChange(updated.join(','))
  }

  return (
    <Box sx={{ width: '100%' }}>
      {label && (
        <Typography variant='subtitle2' fontWeight={700} sx={{ mb: 4, color: 'text.secondary', textAlign: 'center' }}>
          {label}
        </Typography>
      )}

      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 4,
          p: 6,
          bgcolor: 'background.paper',
          borderRadius: '16px',
          border: '1px solid',
          borderColor: 'divider',
          boxShadow: theme => theme.shadows[1]
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 10, mb: 2, width: '100%' }}>
          <Typography
            variant='caption'
            fontWeight={800}
            color='primary'
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              px: 2,
              py: 1,
              borderRadius: '8px',
              bgcolor: 'primary.lighter'
            }}
          >
            <i className='ri-arrow-left-line' /> {dictionary['shared']?.Left || 'Anatomical Right (Viewer Left) / يمين المصاب'}
          </Typography>
          <Typography
            variant='caption'
            fontWeight={800}
            color='primary'
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              px: 2,
              py: 1,
              borderRadius: '8px',
              bgcolor: 'primary.lighter'
            }}
          >
            {dictionary['shared']?.Right || 'Anatomical Left (Viewer Right) / يسار المصاب'} <i className='ri-arrow-right-line' />
          </Typography>
        </Box>

        {/* Side Toggle Buttons (Front/Back) */}
        <ButtonGroup
          variant='outlined'
          size='small'
          aria-label='body side toggle'
          sx={{ borderRadius: '12px', overflow: 'hidden' }}
        >
          <Button
            variant={side === 'front' ? 'contained' : 'outlined'}
            onClick={() => setSide('front')}
            sx={{ px: 6, py: 2, fontWeight: 700 }}
          >
            {dictionary['shared']?.Front || 'Front / الأمام'}
          </Button>
          <Button
            variant={side === 'back' ? 'contained' : 'outlined'}
            onClick={() => setSide('back')}
            sx={{ px: 6, py: 2, fontWeight: 700 }}
          >
            {dictionary['shared']?.Back || 'Back / الخلف'}
          </Button>
        </ButtonGroup>

        {/* Interactive Body Component */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            maxWidth: '100%',
            overflow: 'hidden',
            p: 2,
            cursor: 'crosshair',
            transition: 'all 0.3s ease',
            '& svg': {
              maxWidth: '100%',
              height: 'auto',
              filter: 'drop-shadow(0px 4px 6px rgba(0,0,0,0.1))'
            }
          }}
        >
          <Body
            data={Object.entries(
              selectedParts.reduce((acc, p) => {
                const isLeft = p.startsWith('left-')
                const isRight = p.startsWith('right-')
                const baseSlug = p.replace('left-', '').replace('right-', '')

                if (!acc[baseSlug]) acc[baseSlug] = { left: false, right: false, generic: false }
                if (isLeft) acc[baseSlug].left = true
                else if (isRight) acc[baseSlug].right = true
                else acc[baseSlug].generic = true

                return acc
              }, {} as Record<string, { left: boolean; right: boolean; generic: boolean }>)
            ).flatMap(([slug, flags]) => {
              // If both sides are selected, or the generic part is selected,
              // return a single entry without a side to highlight everything
              if (flags.generic || (flags.left && flags.right)) {
                return [{ slug: slug as any, intensity: 2 }]
              }

              const results = []

              if (flags.left) results.push({ slug: slug as any, intensity: 2, side: 'left' as const })
              if (flags.right) results.push({ slug: slug as any, intensity: 2, side: 'right' as const })

              return results
            })}
            onBodyPartClick={handleClick}
            side={side}
            scale={1.8}
          />
        </Box>

      </Box>
    </Box>
  )
}

export default BodyMap
