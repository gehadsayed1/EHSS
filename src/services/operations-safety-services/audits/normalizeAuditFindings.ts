import type { AuditFinding, TemplateFindingItemModel } from './types'

export type AuditFindingRow = AuditFinding

export function normalizeRuntimeFinding(raw: Record<string, unknown>, auditId: string): AuditFindingRow {
  const status = (raw.status as string | number) ?? 1

  return {
    id: String(raw.id ?? ''),
    auditId: String(raw.auditId ?? auditId),
    findingId: raw.findingId != null ? String(raw.findingId) : undefined,
    finding: String(raw.finding ?? ''),
    findingAr: raw.findingAr != null ? String(raw.findingAr) : undefined,
    recommendation: String(raw.recommendation ?? ''),
    recommendationAr: raw.recommendationAr != null ? String(raw.recommendationAr) : undefined,
    correctiveAction: raw.correctiveAction != null ? String(raw.correctiveAction) : undefined,
    correctiveActionAr: raw.correctiveActionAr != null ? String(raw.correctiveActionAr) : undefined,
    dueDate: raw.dueDate != null ? String(raw.dueDate) : undefined,
    status,
    statusName: String(raw.statusName ?? 'Open'),
    statusNameAr: raw.statusNameAr != null ? String(raw.statusNameAr) : undefined,
    statusColor: raw.statusColor != null ? String(raw.statusColor) : undefined,
    assignedToUserId: raw.assignedToUserId != null ? String(raw.assignedToUserId) : undefined,
    assignedToUserName: raw.assignedToUserName != null ? String(raw.assignedToUserName) : undefined,
    assignedToDepartmentId:
      raw.assignedToDepartmentId != null ? String(raw.assignedToDepartmentId) : undefined,
    assignedToDepartmentName:
      raw.assignedToDepartmentName != null ? String(raw.assignedToDepartmentName) : undefined,
    note: raw.note != null ? String(raw.note) : undefined,
    noteAr: raw.noteAr != null ? String(raw.noteAr) : undefined,
    attachmentUrl: raw.attachmentUrl != null ? String(raw.attachmentUrl) : undefined,
    attachments: Array.isArray(raw.attachments) ? raw.attachments.map(String) : undefined,
    result: raw.result != null ? String(raw.result) : undefined,
    createdAt: raw.createdAt != null ? String(raw.createdAt) : undefined,
    isTemplateSnapshot: false
  }
}

export function mapTemplateFindingToSnapshot(
  item: TemplateFindingItemModel,
  auditId: string
): AuditFindingRow {
  return {
    id: item.id ? `tpl-${item.id}` : `tpl-${item.finding.slice(0, 24)}`,
    auditId,
    findingId: item.id,
    finding: item.finding,
    findingAr: item.findingAr,
    recommendation: item.recommendation,
    recommendationAr: item.recommendationAr,
    status: 1,
    statusName: 'Open',
    statusNameAr: 'مفتوح',
    statusColor: '🟢',
    isTemplateSnapshot: true
  }
}

function isRuntimeWorkflowRow(row: Record<string, unknown>): boolean {
  if (row.isTemplateSnapshot === true) return false
  if (row.assignedToUserId || row.assignedToDepartmentId) return true
  if (row.assignedToUserName || row.assignedToDepartmentName) return true

  const status = row.status

  if (status != null && status !== 1 && status !== '1' && status !== 'Open') return true

  return false
}

/** Template rows embedded on GET /Audits/{id} — not yet runtime workflow entities. */
export function extractTemplateFindingsFromAudit(raw: unknown): TemplateFindingItemModel[] {
  if (!Array.isArray(raw)) return []

  return raw
    .filter(item => {
      const row = item as Record<string, unknown>

      return Boolean(row.finding) && !isRuntimeWorkflowRow(row)
    })
    .map(item => {
      const row = item as Record<string, unknown>

      return {
        id: row.id != null ? String(row.id) : row.findingId != null ? String(row.findingId) : undefined,
        finding: String(row.finding ?? ''),
        findingAr: row.findingAr != null ? String(row.findingAr) : undefined,
        recommendation: String(row.recommendation ?? ''),
        recommendationAr: row.recommendationAr != null ? String(row.recommendationAr) : undefined
      }
    })
}

export function mergeTemplateFindingLists(
  ...lists: (TemplateFindingItemModel[] | undefined)[]
): TemplateFindingItemModel[] {
  const seen = new Set<string>()
  const merged: TemplateFindingItemModel[] = []

  for (const list of lists) {
    for (const item of list || []) {
      if (!item.finding?.trim()) continue
      const key = item.id || `${item.finding}::${item.recommendation}`

      if (seen.has(key)) continue
      seen.add(key)
      merged.push(item)
    }
  }

  return merged
}

export function mergeRuntimeAndTemplateFindings(
  runtime: AuditFindingRow[],
  templateFindings: TemplateFindingItemModel[] | undefined,
  auditId: string
): AuditFindingRow[] {
  const runtimeFindingIds = new Set(runtime.map(f => f.findingId).filter(Boolean) as string[])

  // Fallback to text-based dedup if findingId is missing (backend limitation)
  const runtimeFindingTexts = new Set(runtime.map(f => f.finding.trim().toLowerCase()))

  const snapshots = (templateFindings || [])
    .filter(t => t.finding?.trim())
    .filter(t => {
      if (t.id && runtimeFindingIds.has(t.id)) return false

      if (runtimeFindingTexts.has(t.finding.trim().toLowerCase())) return false

      return true
    })
    .map(t => mapTemplateFindingToSnapshot(t, auditId))

  return [...runtime, ...snapshots]
}

export function parseFindingsApiResponse(data: unknown, auditId: string): AuditFindingRow[] {
  if (Array.isArray(data)) {
    return data.map(row => normalizeRuntimeFinding(row as Record<string, unknown>, auditId))
  }

  if (data && typeof data === 'object' && 'items' in data) {
    const items = (data as { items: unknown[] }).items

    if (Array.isArray(items)) {
      return items.map(row => normalizeRuntimeFinding(row as Record<string, unknown>, auditId))
    }
  }

  return []
}
