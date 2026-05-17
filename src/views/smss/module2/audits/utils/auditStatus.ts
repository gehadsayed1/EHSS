export type AuditStatusKey =
  | 'draft'
  | 'open'
  | 'scheduled'
  | 'in progress'
  | 'started'
  | 'completed'
  | 'signed'
  | 'closed'
  | 'cancelled'
  | ''

/** Fallback when statusName is missing — aligned with GET /Audits/paged API. */
const STATUS_BY_CODE: Record<number, AuditStatusKey> = {
  0: 'draft',
  1: 'open',
  2: 'in progress',
  3: 'scheduled',
  4: 'completed',
  5: 'signed',
  6: 'closed',
  7: 'cancelled'
}

const NAME_TO_KEY: Record<string, AuditStatusKey> = {
  open: 'open',
  'in progress': 'in progress',
  scheduled: 'scheduled',
  draft: 'draft',
  completed: 'completed',
  signed: 'signed',
  closed: 'closed',
  cancelled: 'cancelled',
  'pending review': 'completed',
  'قيد التنفيذ': 'in progress',
  مفتوح: 'open',
  مجدول: 'scheduled',
  مسودة: 'draft',
  مغلق: 'closed',
  ملغي: 'cancelled',
  'قيد المراجعة': 'completed'
}

/** Normalize API status — prefers statusName over numeric code (API names are authoritative). */
export function normalizeAuditStatusKey(
  status: string | number | undefined | null,
  statusName?: string | null
): AuditStatusKey {
  const name = statusName?.toLowerCase().trim().replace(/-/g, ' ') || ''

  if (name && NAME_TO_KEY[name]) return NAME_TO_KEY[name]
  if (name) return name as AuditStatusKey

  if (typeof status === 'number' && Number.isFinite(status)) {
    const mapped = STATUS_BY_CODE[status]

    if (mapped) return mapped
  }

  const raw = status != null ? String(status).trim() : ''

  if (raw && Number.isNaN(Number(raw))) {
    return raw.toLowerCase().replace(/-/g, ' ') as AuditStatusKey
  }

  if (raw) {
    const fromCode = STATUS_BY_CODE[Number(raw)]

    if (fromCode) return fromCode
  }

  return ''
}

export function getAuditStatusChipColor(
  status: string | number | undefined | null,
  statusName?: string | null
): 'default' | 'success' | 'warning' | 'info' | 'error' {
  const key = normalizeAuditStatusKey(status, statusName)

  switch (key) {
    case 'completed':
    case 'closed':
    case 'signed':
      return 'success'
    case 'in progress':
    case 'started':
      return 'warning'
    case 'scheduled':
    case 'open':
      return 'info'
    case 'cancelled':
      return 'error'
    default:
      return 'default'
  }
}

export function isAuditStatus(
  status: string | number | undefined | null,
  statusName: string | null | undefined,
  ...keys: AuditStatusKey[]
): boolean {
  const key = normalizeAuditStatusKey(status, statusName)

  
return keys.includes(key)
}

/** Status filter options for list filters — values match API status codes. */
export function getAuditStatusFilterOptions(
  labels: Record<string, string> | undefined,
  allLabel: string
): { value: string; label: string }[] {
  return [
    { value: '', label: allLabel },
    { value: '1', label: labels?.['1'] || 'Open' },
    { value: '2', label: labels?.['2'] || 'In Progress' },
    { value: '3', label: labels?.['3'] || 'Scheduled' },
    { value: '4', label: labels?.['4'] || 'Completed' },
    { value: '5', label: labels?.['5'] || 'Closed' },
    { value: '6', label: labels?.['6'] || 'Cancelled' }
  ]
}
