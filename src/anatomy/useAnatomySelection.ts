'use client'

import { useState, useCallback, useMemo } from 'react'

import type { AnatomyNodeId, AnatomyNode } from './anatomyTree'
import { getNode } from './anatomyResolver'

export function useAnatomySelection(initialIds?: AnatomyNodeId[]) {
  const [selectedIds, setSelectedIds] = useState<Set<AnatomyNodeId>>(
    () => new Set(initialIds ?? [])
  )

  const toggle = useCallback((id: AnatomyNodeId) => {
    setSelectedIds(prev => {
      const next = new Set(prev)

      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }

      
return next
    })
  }, [])

  const select = useCallback((id: AnatomyNodeId) => {
    setSelectedIds(prev => {
      const next = new Set(prev)

      next.add(id)
      
return next
    })
  }, [])

  const deselect = useCallback((id: AnatomyNodeId) => {
    setSelectedIds(prev => {
      const next = new Set(prev)

      next.delete(id)
      
return next
    })
  }, [])

  const isSelected = useCallback(
    (id: AnatomyNodeId) => selectedIds.has(id),
    [selectedIds]
  )

  const clear = useCallback(() => {
    setSelectedIds(new Set())
  }, [])

  const setFromIds = useCallback((ids: AnatomyNodeId[]) => {
    setSelectedIds(new Set(ids))
  }, [])

  const replaceSelection = useCallback((idsOrUpdater: Set<AnatomyNodeId> | ((prev: Set<AnatomyNodeId>) => Set<AnatomyNodeId>)) => {
    if (typeof idsOrUpdater === 'function') {
      setSelectedIds(idsOrUpdater as (prev: Set<AnatomyNodeId>) => Set<AnatomyNodeId>)
    } else {
      setSelectedIds(new Set(idsOrUpdater))
    }
  }, [])

  const getSelectedNodes = useCallback((): AnatomyNode[] => {
    return [...selectedIds]
      .map(id => getNode(id))
      .filter(Boolean) as AnatomyNode[]
  }, [selectedIds])

  const selectedNodes = useMemo(() => getSelectedNodes(), [getSelectedNodes])

  return {
    selectedIds,
    selectedNodes,
    toggle,
    select,
    deselect,
    isSelected,
    clear,
    setFromIds,
    replaceSelection,
  }
}
