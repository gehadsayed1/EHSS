'use client'

import { useState, useEffect, useRef } from 'react'

import { Box, Typography, Button, ButtonGroup, Divider } from '@mui/material'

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
  const containerRef = useRef<HTMLDivElement>(null)
  const lastClickX = useRef<number>(0)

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

  const handleClick = (bodyPart: any) => {
    let part = bodyPart.slug

    if (!part) return

    // Automatic side detection
    if (containerRef.current) {
      const center = containerRef.current.clientWidth / 2
      const isLeftSideOfScreen = lastClickX.current < center

      // Screen-based detection (Intuitive for user)
      // Screen Left = Left, Screen Right = Right
      const detectedSide: 'left' | 'right' = isLeftSideOfScreen ? 'left' : 'right'

      // Only apply prefix if the part doesn't already have one
      if (detectedSide && !part.startsWith('left-') && !part.startsWith('right-')) {
        part = `${detectedSide}-${part}`
      }
    }

    const updated = selectedParts.includes(part)
      ? selectedParts.filter(p => p !== part)
      : [...selectedParts, part]

    setSelectedParts(updated)
    onChange(updated.join(','))
  }

  const handleContainerMouseDown = (e: React.MouseEvent) => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect()

      lastClickX.current = e.clientX - rect.left
    }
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
            <i className='ri-arrow-left-line' /> {dictionary['shared']?.Left || 'Your Left / يسارك'}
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
            {dictionary['shared']?.Right || 'Your Right / يمينك'} <i className='ri-arrow-right-line' />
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
          ref={containerRef}
          onMouseDown={handleContainerMouseDown}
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
            data={selectedParts.map(p => {
              const sideVal = p.startsWith('left-') ? 'left' : p.startsWith('right-') ? 'right' : undefined
              const baseSlug = p.replace('left-', '').replace('right-', '')

              return {
                slug: baseSlug as any,
                intensity: 2,
                side: sideVal
              }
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
