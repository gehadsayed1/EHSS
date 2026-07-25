'use client'

import { useState, useEffect, useCallback } from 'react'
import { fetchSPIHistory, fetchSPIStatistics } from '@/services/spi'
import { mapAPILevel } from '@/utils/spi'
import type { SPIRecord } from '@/types/spi'
import type { SPIStatisticsResponse } from '@/services/spi'

export function useSPIDashboardData() {
  const [history, setHistory] = useState<SPIRecord[]>([])
  const [statistics, setStatistics] = useState<SPIStatisticsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [records, stats] = await Promise.all([
        fetchSPIHistory(),
        fetchSPIStatistics()
      ])
      setHistory(Array.isArray(records) ? records.map(r => ({ ...r, level: mapAPILevel(r.level) })) : [])
      if (stats?.latestByType) {
        const mapped = { ...stats, latestByType: Object.fromEntries(
          Object.entries(stats.latestByType).map(([k, v]) => [k, { ...v, level: mapAPILevel(v.level) }])
        )}
        setStatistics(mapped)
      } else {
        setStatistics(stats)
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  return { history, statistics, loading, error, reload: load }
}
