import { BODY_PARTS_MAP_EN, BODY_PARTS_MAP_AR, BODY_PARTS_REVERSE_MAP_ALL } from '@/data/bodyPartsData'

import type { AnatomyNodeId } from './anatomyTree'
import { getNode } from './anatomyResolver'

export type LegacyResult = {
  bodyArea: string
  bodyAreaAr: string
}

export function serializeToLegacy(selectedIds: Set<AnatomyNodeId>): LegacyResult {
  const enLabels: string[] = []
  const arLabels: string[] = []

  for (const id of selectedIds) {
    const node = getNode(id)

    if (node) {
      enLabels.push(node.labelEn)
      arLabels.push(node.labelAr)
      continue
    }

    enLabels.push(BODY_PARTS_MAP_EN[id] || id)
    arLabels.push(BODY_PARTS_MAP_AR[id] || id)
  }

  return {
    bodyArea: enLabels.join(','),
    bodyAreaAr: arLabels.join(','),
  }
}

function expandLegacyLabel(label: string): string[] {
  const trimmed = label.trim()

  if (!trimmed) return []

  const directSlug = BODY_PARTS_REVERSE_MAP_ALL[trimmed]

  if (directSlug) return [directSlug]

  const lowerSlug = BODY_PARTS_REVERSE_MAP_ALL[trimmed.toLowerCase()]

  if (lowerSlug) return [lowerSlug]

  return [trimmed]
}

export function deserializeFromLegacy(bodyArea: string): AnatomyNodeId[] {
  if (!bodyArea) return []

  if (bodyArea.startsWith('[') && bodyArea.endsWith(']')) {
    try {
      const parsed = JSON.parse(bodyArea)

      if (Array.isArray(parsed)) return parsed
    } catch {
      return []
    }

    
return []
  }

  const labels = bodyArea.split(',').map(s => s.trim()).filter(Boolean)

  const ids: AnatomyNodeId[] = []

  for (const label of labels) {
    const slugs = expandLegacyLabel(label)

    for (const slug of slugs) {
      const node = getNode(slug)

      if (node) {
        ids.push(node.id)
      } else if (slug.includes('.')) {
        ids.push(slug as AnatomyNodeId)
      } else {
        ids.push(slug as AnatomyNodeId)
      }
    }
  }

  const seen = new Set<AnatomyNodeId>()

  
return ids.filter(id => {
    if (seen.has(id)) return false
    seen.add(id)
    
return true
  })
}
