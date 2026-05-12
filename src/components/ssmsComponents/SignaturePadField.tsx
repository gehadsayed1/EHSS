'use client'

import { useEffect, useRef } from 'react'

import SignatureCanvas from 'react-signature-canvas'
import { Button, useTheme } from '@mui/material'

import { useDictionary } from '@/contexts/DictionaryContext'

type Props = {
  value?: string
  onChange: (value: string) => void
  disabled?: boolean
  label?: string
}

/**
 * Export the signature as a PNG with a solid white background baked in.
 *
 * react-signature-canvas's toDataURL() exports a transparent-background PNG.
 * When the stroke color is white (dark mode) or when the image is displayed
 * against a white container, the signature becomes invisible.
 *
 * Fix: composite the canvas onto a white 2D context before exporting so the
 * saved data URL always has an opaque white background regardless of theme.
 */
function exportWithWhiteBackground(sigCanvas: SignatureCanvas): string {
  const canvas = sigCanvas.getCanvas()
  const offscreen = document.createElement('canvas')
  offscreen.width = canvas.width
  offscreen.height = canvas.height
  const ctx = offscreen.getContext('2d')!
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, offscreen.width, offscreen.height)
  ctx.drawImage(canvas, 0, 0)
  return offscreen.toDataURL('image/png')
}

const SignaturePadField = ({ value, onChange, disabled, label }: Props) => {
  const dictionary = useDictionary()
  const theme = useTheme()
  const mode = theme.palette.mode

  const sigRef = useRef<SignatureCanvas | null>(null)

  const handleEnd = () => {
    if (!sigRef.current) return
    onChange(exportWithWhiteBackground(sigRef.current))
  }

  const clear = () => {
    sigRef.current?.clear()
    onChange('')
  }

  useEffect(() => {
    if (value && sigRef.current) {
      if (sigRef.current.isEmpty()) {
        sigRef.current.fromDataURL(value)
      }
    } else if (!value && sigRef.current) {
      sigRef.current.clear()
    }
  }, [value])

  return (
    <div className='flex flex-col gap-2'>
      {label && <label className='text-sm font-semibold text-[var(--mui-palette-text-secondary)]'>{label}</label>}
      <div className='border rounded-md p-2'>
        <SignatureCanvas
          ref={sigRef}
          // Always use black ink — the canvas background is white (via CSS),
          // and the exported PNG always gets a white background baked in.
          penColor='black'
          canvasProps={{
            className: 'w-full h-[200px] bg-white'
          }}
          onEnd={handleEnd}
        />

        {!disabled && (
          <Button onClick={clear} sx={{ borderRadius: '50px' }} size='small'>
            {dictionary['shared'].clear}
          </Button>
        )}
      </div>
    </div>
  )
}

export default SignaturePadField
