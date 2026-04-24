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

const SignaturePadField = ({ value, onChange, disabled, label }: Props) => {
  const dictionary = useDictionary()
  const theme = useTheme()
  const mode = theme.palette.mode

  const sigRef = useRef<SignatureCanvas | null>(null)

  const handleEnd = () => {
    if (!sigRef.current) return
    const dataUrl = sigRef.current.toDataURL()

    onChange(dataUrl)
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
      {label && (
        <label className='text-sm font-semibold text-[var(--mui-palette-text-secondary)]'>
          {label}
        </label>
      )}
      <div className='border rounded-md p-2'>
        <SignatureCanvas
          ref={sigRef}
        penColor={mode !== 'dark' ? 'black' : 'white'}
        canvasProps={{
          className: 'w-full h-[200px] bg-[var(--c1-bg-color)]'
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
