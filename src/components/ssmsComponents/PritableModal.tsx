'use client'

import { useRef, useEffect } from 'react'

import { Dialog, DialogContent, DialogActions, Button } from '@mui/material'

import { useDictionary } from '@/contexts/DictionaryContext'

type PrintModalProps = {
  open: boolean
  setOpen: (open: boolean) => void
  onClose: () => void
  tableRef: React.RefObject<HTMLDivElement | null>
}

const PrintTableModal = ({ open, setOpen, tableRef }: PrintModalProps) => {
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const dictionary = useDictionary()

  const handleClose = () => {
    setOpen(false)
  }

  const syncIframeContent = () => {
    const iframe = iframeRef.current
    const container = tableRef.current

    if (!iframe || !container || !iframe.contentDocument) return

    const doc = iframe.contentDocument
    const currentDirection = window.getComputedStyle(container).direction || 'rtl'

    doc.open()
    doc.close()

    const style = doc.createElement('style')

    style.textContent = `
      body {
        font-family: 'Cairo', sans-serif;
        direction: ${currentDirection};
        padding: 20px;
        text-align: ${currentDirection === 'rtl' ? 'right' : 'left'};
      }
      table { width: 100%; border-collapse: collapse; }
      th, td { border: 1px solid #ddd; padding: 10px; }
      @media print { body { padding: 0; } }
    `
    doc.head.appendChild(style)

    const body = doc.body

    body.style.direction = currentDirection
    body.innerHTML = ''

    const contentClone = container.cloneNode(true) as HTMLElement

    body.appendChild(contentClone)
  }

  useEffect(() => {
    if (open) {
      setTimeout(syncIframeContent, 200)
    }
  }, [open])

  const handlePrint = () => {
    const iframe = iframeRef.current

    if (iframe?.contentWindow) {
      iframe.contentWindow.focus()
      iframe.contentWindow.print()
    }
  }

  return (
    <Dialog open={open} maxWidth='lg' fullWidth onClose={handleClose}>
      <DialogContent>
        <iframe ref={iframeRef} style={{ width: '100%', height: '500px', border: '1px solid #e0e0e0' }} />
      </DialogContent>
      <DialogActions sx={{ p: 3 }}>
        <Button onClick={handlePrint} variant='contained'>
          {(dictionary['shared'] as any).Print}{' '}
        </Button>
        <Button onClick={handleClose} color='inherit'>
          {(dictionary['shared'] as any).Close}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default PrintTableModal
