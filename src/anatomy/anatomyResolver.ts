import { ANATOMY_TREE, type AnatomyNodeId, type AnatomyNode, type ZoomType, FACE_CHILD_IDS, HAND_CHILD_IDS, FOOT_CHILD_IDS, ZOOMABLE_REGIONS } from './anatomyTree'

export function getNode(id: AnatomyNodeId): AnatomyNode | undefined {
  return ANATOMY_TREE[id]
}

export function getChildren(id: AnatomyNodeId): AnatomyNode[] {
  const node = ANATOMY_TREE[id]

  if (!node?.childrenIds) return []
  
return node.childrenIds.map(cid => ANATOMY_TREE[cid]).filter(Boolean)
}

export function getAncestors(id: AnatomyNodeId): AnatomyNode[] {
  const result: AnatomyNode[] = []
  let current = ANATOMY_TREE[id]

  while (current?.parentId) {
    const parent = ANATOMY_TREE[current.parentId]

    if (parent) {
      result.push(parent)
      current = parent
    } else {
      break
    }
  }

  
return result
}

export function isZoomable(id: AnatomyNodeId): ZoomType | null {
  return ZOOMABLE_REGIONS[id] ?? null
}

export function getZoomChildren(type: ZoomType, side?: 'left' | 'right'): AnatomyNode[] {
  if (type === 'face') {
    return FACE_CHILD_IDS.map(id => ANATOMY_TREE[id]).filter(Boolean)
  }

  if ((type === 'hand' || type === 'foot') && side) {
    const ids = type === 'hand' ? HAND_CHILD_IDS : FOOT_CHILD_IDS

    return ids
      .filter(id => id.endsWith(`.${side}`))
      .map(id => ANATOMY_TREE[id])
      .filter(Boolean)
  }

  return []
}

export function isFaceNode(id: AnatomyNodeId): boolean {
  return FACE_CHILD_IDS.includes(id) || id.startsWith('face.')
}

export function isHandNode(id: AnatomyNodeId): boolean {
  return HAND_CHILD_IDS.includes(id) || id.startsWith('hand.')
}

export function isFootNode(id: AnatomyNodeId): boolean {
  return FOOT_CHILD_IDS.includes(id) || id.startsWith('foot.')
}

export function resolveSideFromParent(id: AnatomyNodeId): 'left' | 'right' | undefined {
  const node = ANATOMY_TREE[id]

  
return node?.side
}
