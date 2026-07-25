'use client'

import { useState, useEffect, useCallback } from 'react'
import { fetchSPIHistory, saveSPIHistory, deleteSPIHistory } from '@/services/spi'
import { mapAPILevel } from '@/utils/spi'
import type { SPIRecord, KPILevel } from '@/types/spi'

export function useSPIHistoryManager(type: string) {
  const [history, setHistory] = useState<SPIRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const records = await fetchSPIHistory(type)
      const mapped = Array.isArray(records) ? records.map(r => ({ ...r, level: mapAPILevel(r.level) })) : []
      setHistory(mapped)
    } catch (err: any) {
      setError(err?.message || 'Failed to load history')
    } finally {
      setLoading(false)
    }
  }, [type])

  useEffect(() => { load() }, [load])

  const saveRecord = useCallback(async (value: number, level: KPILevel) => {
    setSaving(true)
    setError(null)
    try {
      const saved = await saveSPIHistory({
        type,
        value,
        level,
        name: `${type} - ${new Date().toLocaleDateString()}`
      })
      setHistory(prev => [{ ...saved, level: mapAPILevel(saved.level) }, ...prev])
      return saved
    } catch (err: any) {
      setError(err?.message || 'Save failed')
      throw err
    } finally {
      setSaving(false)
    }
  }, [type])

  const deleteRecord = useCallback(async (id: number) => {
    setError(null)
    try {
      await deleteSPIHistory(String(id))
      setHistory(prev => prev.filter(r => r.id !== id))
    } catch (err: any) {
      setError(err?.message || 'Delete failed')
      throw err
    }
  }, [])

  const resetError = useCallback(() => setError(null), [])

  return { history, loading, saving, error, saveRecord, deleteRecord, reload: load, resetError }
}
