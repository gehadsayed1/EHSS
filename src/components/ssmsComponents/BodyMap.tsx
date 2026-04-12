'use client'

import { useState, useEffect } from 'react'

import { Box, Typography, Button, Tooltip, Chip } from '@mui/material'

interface BodyMapProps {
  value?: string // JSON string of selected parts
  onChange: (value: string) => void
  label?: string
}

import { BODY_PARTS } from './BodyMapData'

const BodyMap = ({ value, onChange, label }: BodyMapProps) => {
  const [selectedParts, setSelectedParts] = useState<string[]>([])

  // Sync with prop value
  useEffect(() => {
    if (value) {
      try {
        const parsed = JSON.parse(value)

        if (Array.isArray(parsed)) {
          setSelectedParts(parsed)
        }
      } catch (e) {
        console.error('Failed to parse body parts value', e)
      }
    } else {
      setSelectedParts([])
    }
  }, [value])

  const togglePart = (partId: string) => {
    const updated = selectedParts.includes(partId)
      ? selectedParts.filter(p => p !== partId)
      : [...selectedParts, partId]

    setSelectedParts(updated)
    onChange(JSON.stringify(updated))
  }

  return (
    <Box sx={{ width: '100%' }}>
      {label && (
        <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 2, color: 'text.secondary' }}>
          {label}
        </Typography>
      )}

      <Box sx={{
        position: 'relative',
        width: '100%',
        bgcolor: 'background.paper',
        borderRadius: '12px',
        overflow: 'hidden',
        border: '1px solid',
        borderColor: 'divider',
        p: 2
      }}>
        {/* Main Body Map Image */}
        <Box sx={{ position: 'relative', width: '100%', aspectRatio: '1/1', display: 'flex', alignItems: 'center' }}>
          <img
            src="/images/smss/incidents/body.png"
            alt="Body Map"
            style={{ width: '100%', objectFit: 'contain', display: 'block' }}
          />

          {/* Overlay Clickable Areas */}
          {BODY_PARTS.map(part => (
            <Tooltip key={part.id} title={part.label} arrow>
              <Box
                onClick={() => togglePart(part.id)}
                sx={{
                  position: 'absolute',
                  cursor: 'pointer',
                  borderRadius: '4px',
                  transition: 'all 0.1s ease',
                  zIndex: 2,
                  ...part.style,
                  bgcolor: selectedParts.includes(part.id)
                    ? 'rgba(255, 0, 0, 0.4)'
                    : 'transparent',
                  border: '1px solid',
                  borderColor: selectedParts.includes(part.id)
                    ? 'error.main'
                    : 'rgba(255, 0, 0, 0.15)', // Persistent subtle border
                  '&:hover': {
                    bgcolor: 'rgba(255, 0, 0, 0.25)',
                    borderColor: 'error.light',
                    zIndex: 3
                  }
                }}
              />
            </Tooltip>
          ))}
        </Box>
      </Box>
    </Box>
  )
}

export default BodyMap
