import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'

export type ProgramLookupItem = { id: string; name: string; nameAr?: string; label: string }

const normalizeList = (data: unknown): unknown[] => {
  if (Array.isArray(data)) return data
  if (data && typeof data === 'object' && Array.isArray((data as { items?: unknown[] }).items))
    return (data as { items: unknown[] }).items
  return []
}

/** GET /Departments — target departments for training programs. */
export const fetchDepartmentsForPrograms = async (): Promise<ProgramLookupItem[]> => {
  const { data } = await axiosInstance.get(ENDPOINT_PATHS.departmentsAll)
  const list = normalizeList(data)
  return list
    .map((row: unknown) => {
      const r = row as { id?: string; name?: string; nameAr?: string }
      const id = r.id != null ? String(r.id) : ''
      const name = String(r.name ?? '')
      const nameAr = r.nameAr != null ? String(r.nameAr) : ''
      const label = String(r.name ?? r.nameAr ?? id)
      return { id, name, nameAr, label: label || id }
    })
    .filter(x => x.id)
}

/** GET /ExternalEntities — external training providers. */
export const fetchExternalEntitiesForPrograms = async (): Promise<ProgramLookupItem[]> => {
  const { data } = await axiosInstance.get(ENDPOINT_PATHS.externalEntitiesAll)
  const list = normalizeList(data)
  return list
    .map((row: unknown) => {
      const r = row as { id?: string; name?: string; nameAr?: string }
      const id = r.id != null ? String(r.id) : ''
      const name = String(r.name ?? '')
      const nameAr = r.nameAr != null ? String(r.nameAr) : ''
      const label = String(r.name ?? r.nameAr ?? id)
      return { id, name, nameAr, label: label || id }
    })
    .filter(x => x.id)
}
