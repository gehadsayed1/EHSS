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

  const handleClick = (bodyPart: any) => {
    const part = bodyPart.slug

    if (!part) return

    const updated = selectedParts.includes(part)
      ? selectedParts.filter(p => p !== part)
      : [...selectedParts, part]

    setSelectedParts(updated)
    onChange(updated.join(','))
  }

  return (
    <Box sx={{ width: '100%' }}>
      {label && (
        <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 4, color: 'text.secondary', textAlign: 'center' }}>
          {label}
        </Typography>
      )}

      <Box sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4,
        p: 4,
        bgcolor: 'background.paper',
        borderRadius: '12px',
        border: '1px solid',
        borderColor: 'divider'
      }}>
        {/* Side Toggle Buttons */}
        <ButtonGroup variant="outlined" size="small" aria-label="body side toggle">
          <Button
            variant={side === 'front' ? 'contained' : 'outlined'}
            onClick={() => setSide('front')}
            sx={{ px: 4 }}
          >
            {dictionary['shared']?.Front || 'Front'}
          </Button>
          <Button
            variant={side === 'back' ? 'contained' : 'outlined'}
            onClick={() => setSide('back')}
            sx={{ px: 4 }}
          >
            {dictionary['shared']?.Back || 'Back'}
          </Button>
        </ButtonGroup>

        {/* Interactive Body Component */}
        <Box sx={{
          display: 'flex',
          justifyContent: 'center',
          maxWidth: '100%',
          overflow: 'hidden',
          '& svg': {
            maxWidth: '100%',
            height: 'auto'
          }
        }}>
          <Body
            data={selectedParts.map(p => ({ slug: p as any, intensity: 2 }))}
            onBodyPartClick={handleClick}
            
            side={side}
            scale={1.5}
          />
        </Box>

        {/* Selection Status */}
        {selectedParts.length > 0 && (
          <Typography variant="caption" color="text.secondary" sx={{ fontStyle: 'italic' }}>
            {dictionary['shared']?.SelectedAreas || 'Selected'}: {selectedParts.join(', ')}
          </Typography>
        )}
      </Box>
    </Box>
  )
}

export default BodyMap
