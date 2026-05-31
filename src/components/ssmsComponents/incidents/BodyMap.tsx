'use client'

import { useState, useEffect, useCallback, useRef } from 'react'

import { Box, Typography, Button, ButtonGroup } from '@mui/material'

import Body from "@mjcdev/react-body-highlighter"

import { useDictionary } from '@/contexts/DictionaryContext'
import { useAnatomySelection } from '@/anatomy/useAnatomySelection'
import { deserializeFromLegacy } from '@/anatomy/anatomySerializer'
import { getNode, isZoomable } from '@/anatomy/anatomyResolver'
import type { AnatomyNodeId, ZoomType } from '@/anatomy/anatomyTree'
import ZoomModal from '@/components/anatomy/ZoomModal'

const PLURAL_TO_SINGULAR: Record<string, string> = {
  hands: 'hand',
  feet: 'foot',
  calves: 'calf',
  knees: 'knee',
  ankles: 'ankle',
  adductors: 'adductor',
  obliques: 'oblique',
  forearms: 'forearm',
  hamstrings: 'hamstring',
  deltoids: 'deltoid',
}

interface BodyMapProps {
  value?: string
  onChange: (value: string) => void
  label?: string
}

function resolveSvgSlug(id: AnatomyNodeId): { slug: string; side?: 'left' | 'right' } | null {
  let node = getNode(id)

  if (!node) return null

  while (node && !node.svgSlug) {
    if (node.parentId) {
      const parent = getNode(node.parentId)

      if (parent) {
        node = parent
      } else {
        break
      }
    } else {
      break
    }
  }

  if (!node?.svgSlug) return null

  return { slug: node.svgSlug, side: node.side }
}

const BodyMap = ({ value, onChange, label }: BodyMapProps) => {
  const dictionary = useDictionary()
  const { selectedIds, setFromIds, replaceSelection } = useAnatomySelection()
  const [side, setSide] = useState<'front' | 'back'>('front')

  const [zoomModal, setZoomModal] = useState<{
    zoomType: ZoomType
    side: 'left' | 'right'
  } | null>(null)

  useEffect(() => {
    if (value) {
      const ids = deserializeFromLegacy(value)

      setFromIds(ids)
    } else {
      setFromIds([])
    }
  }, [value, setFromIds])

  const prevPayloadRef = useRef('')
  const onChangeRef = useRef(onChange)

  onChangeRef.current = onChange

  useEffect(() => {
    const payload = [...selectedIds].join(',')

    if (prevPayloadRef.current !== payload) {
      prevPayloadRef.current = payload
      onChangeRef.current(payload)
    }
  }, [selectedIds])

  const handleBodyClick = useCallback(
    (bodyPart: any, clickedSide?: string) => {
      const slug: string = bodyPart.slug

      if (!slug) return

      const sideInfo = clickedSide || bodyPart.side
      let id: AnatomyNodeId = slug as AnatomyNodeId

      if (sideInfo && !id.startsWith('left-') && !id.startsWith('right-')) {
        const prefixed = `${sideInfo}-${slug}` as AnatomyNodeId

        if (getNode(prefixed)) {
          id = prefixed
        } else {
          const singular = PLURAL_TO_SINGULAR[slug]

          if (singular) {
            const singularPrefixed = `${sideInfo}-${singular}` as AnatomyNodeId

            if (getNode(singularPrefixed)) {
              id = singularPrefixed
            }
          }
        }
      }

      const zoomType = isZoomable(id)

      if (zoomType) {
        setZoomModal({
          zoomType,
          side: (
            sideInfo ||
            (selectedIds.has('right-hand') || selectedIds.has('right-foot') ? 'right' : 'left')
          ) as 'left' | 'right',
        })
        
return
      }

      replaceSelection(prev => {
        const next = new Set(prev)

        if (next.has(id)) {
          next.delete(id)
        } else {
          next.add(id)
        }

        
return next
      })
    },
    [replaceSelection, selectedIds]
  )

  const handleZoomToggle = useCallback(
    (id: AnatomyNodeId) => {
      replaceSelection(prev => {
        const next = new Set(prev)

        if (next.has(id)) {
          next.delete(id)
        } else {
          next.add(id)
        }

        
return next
      })
    },
    [replaceSelection]
  )

  const svgData = (() => {
    const acc: Record<string, { left: boolean; right: boolean; generic: boolean }> = {}

    for (const id of selectedIds) {
      const resolved = resolveSvgSlug(id)

      if (resolved) {
        const { slug, side: resolvedSide } = resolved

        if (!acc[slug]) {
          acc[slug] = { left: false, right: false, generic: false }
        }

        if (resolvedSide === 'left') {
          acc[slug].left = true
        } else if (resolvedSide === 'right') {
          acc[slug].right = true
        } else {
          acc[slug].generic = true
        }

        continue
      }

      // Legacy slug fallback — pass unrecognized IDs directly to the SVG library
      if (!acc[id]) {
        acc[id] = { left: false, right: false, generic: true }
      }
    }

    return Object.entries(acc).flatMap(([slug, flags]) => {
      if (flags.generic || (flags.left && flags.right)) {
        return [{ slug: slug as any, intensity: 2 }]
      }

      const results: { slug: any; intensity: number; side?: 'left' | 'right' }[] = []

      if (flags.left) results.push({ slug: slug as any, intensity: 2, side: 'left' as const })
      if (flags.right) results.push({ slug: slug as any, intensity: 2, side: 'right' as const })

      return results
    })
  })()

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
          boxShadow: theme => theme.shadows[1],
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
              bgcolor: 'primary.lighter',
            }}
          >
            <i className='ri-arrow-left-line' />{' '}
            {dictionary['shared']?.Left || 'Anatomical Right (Viewer Left) / يمين المصاب'}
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
              bgcolor: 'primary.lighter',
            }}
          >
            {dictionary['shared']?.Right || 'Anatomical Left (Viewer Right) / يسار المصاب'}{' '}
            <i className='ri-arrow-right-line' />
          </Typography>
        </Box>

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
              filter: 'drop-shadow(0px 4px 6px rgba(0,0,0,0.1))',
            },
          }}
        >
          <Body data={svgData} onBodyPartClick={handleBodyClick} side={side} scale={1.8} />
        </Box>
      </Box>

      <ZoomModal
        open={Boolean(zoomModal)}
        zoomType={zoomModal?.zoomType ?? null}
        side={zoomModal?.side ?? 'left'}
        selectedIds={selectedIds}
        onToggle={handleZoomToggle}
        onClose={() => setZoomModal(null)}
        isArabic={dictionary.lang === 'ar'}
      />
    </Box>
  )
}

export default BodyMap
