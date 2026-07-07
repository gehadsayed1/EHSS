'use client'

import { useRef, useState, useCallback } from 'react'

import { exportToPdfWithFileName } from '@/components/ssmsComponents/ExportTableModal'

interface UseDetailPrintOptions {
  fileName?: string | (() => string)
  onBeforePrint?: () => Promise<void>
}

export function useDetailPrint(options: UseDetailPrintOptions = {}) {
  const printRef = useRef<HTMLDivElement>(null)
  const [isPrinting, setIsPrinting] = useState(false)
  const [isReady, setIsReady] = useState(false)

  const handlePrint = useCallback(async () => {
    if (!printRef.current || isPrinting) return
    setIsPrinting(true)
    try {
      if (options.onBeforePrint) {
        await options.onBeforePrint()
      }
      const fileName =
        typeof options.fileName === 'function'
          ? options.fileName()
          : options.fileName || 'document'

      await exportToPdfWithFileName(printRef.current, fileName)
    } catch (error) {
      console.error('Print failed:', error)
    } finally {
      setIsPrinting(false)
    }
  }, [isPrinting, options])

  return {
    printRef,
    isPrinting,
    isReady,
    setIsReady,
    handlePrint
  }
}
