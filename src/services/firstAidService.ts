import axiosInstance from '@/libs/axios'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface FirstAidItem {
  id: string
  name: string
  nameAr: string
  requiredQuantity: number
  availableQuantity: number
  expiryDate: string
  isLowStock: boolean
  isExpired: boolean
  isExpiringSoon: boolean
}

export interface FirstAidAlert {
  id: string
  firstAidBoxId: string
  firstAidItemId?: string
  firstAidBoxNumber?: string
  boxNumber?: string
  firstAidItemName: string
  firstAidItemNameAr?: string
  alertType: number
  alertTypeName: string
  alertIcon: string
  status: number
  statusName: string
  statusColor: string
  message: string
  messageAr: string
  createdAt: string
  resolvedAt?: string | null
  resolvedByUserId?: string | null
  resolvedByName?: string | null
}

export interface FirstAidUsageItem {
  itemId: string
  itemName: string
  itemNameAr?: string
  quantity: number
}

export interface FirstAidUsage {
  id: string
  usageDate: string
  isEmployee: boolean
  employeeName?: string
  employeeNameAr?: string
  injuredPersonName?: string
  injuredPersonNameAr?: string
  injuredPersonIdNumber?: string
  injuredPersonCompany?: string
  itemsUsed: FirstAidUsageItem[]
  notes?: string
  createdByName: string
  createdByNameAr?: string
  createdAt: string
}

export interface FirstAidBox {
  id: string
  boxNumber: string
  locationId?: string
  locationName: string
  locationNameAr?: string
  responsibleUserId?: string
  responsibleUserName: string
  responsibleUserNameAr?: string
  lastInspectionDate: string
  isActive: boolean
  items: FirstAidItem[]
  alerts: FirstAidAlert[]
  usages?: FirstAidUsage[]
  createdAt: string
}

export interface FirstAidStatistics {
  totalBoxes: number
  activeBoxes: number
  inactiveBoxes: number
  totalItems: number
  lowStockItems: number
  expiredItems: number
  expiringSoonItems: number
  totalUsages: number
  employeeUsages: number
  externalUsages: number
  activeAlerts: number
  lowStockAlerts: number
  expiringAlerts: number
  expiredAlerts: number
  boxesByLocation: Record<string, number>
  boxesByLocationAr?: Record<string, number>
  alertsByType: Record<string, number>
}

export interface CreateBoxPayload {
  locationId: string
  responsibleUserId: string
  lastInspectionDate: string
  items: {
    name: string
    nameAr: string
    requiredQuantity: number
    availableQuantity: number
    expiryDate: string
  }[]
}

export interface UpdateBoxPayload {
  id: string
  locationId: string
  responsibleUserId: string
  lastInspectionDate: string
  isActive: boolean
}

export interface AddItemPayload {
  name: string
  nameAr: string
  requiredQuantity: number
  availableQuantity: number
  expiryDate: string
}

export interface RestockPayload {
  itemId: string
  quantityAdded: number
  signature: string
}

export interface RecordUsagePayload {
  firstAidBoxId: string
  usageDate: string
  isEmployee: boolean
  employeeId?: string
  injuredPersonName?: string
  injuredPersonNameAr?: string
  injuredPersonIdNumber?: string
  injuredPersonCompany?: string
  itemsUsed: FirstAidUsageItem[]
  notes?: string
  usedBySignature: string
}

export interface ResolveAlertPayload {
  alertId: string
  signature: string
}

// ─── Boxes ────────────────────────────────────────────────────────────────────

export const getBoxes = (isActive?: boolean): Promise<FirstAidBox[]> =>
  axiosInstance.get('/FirstAid/boxes', { params: isActive !== undefined ? { isActive } : {} }).then(r => r.data?.items ?? r.data ?? [])

export const getBox = (id: string): Promise<FirstAidBox> => axiosInstance.get(`/FirstAid/boxes/${id}`).then(r => r.data)

export const generateBoxNumber = (): Promise<string> =>
  axiosInstance.get('/FirstAid/boxes/generate-number').then(r => r.data?.number ?? r.data ?? '')

export const createBox = (data: CreateBoxPayload): Promise<FirstAidBox> =>
  axiosInstance.post('/FirstAid/boxes', data).then(r => r.data)

export const updateBox = (id: string, data: UpdateBoxPayload): Promise<FirstAidBox> =>
  axiosInstance.put(`/FirstAid/boxes/${id}`, data).then(r => r.data)

export const deleteBox = (id: string): Promise<void> =>
  axiosInstance.delete(`/FirstAid/boxes/${id}`).then(() => undefined)

// ─── Items ────────────────────────────────────────────────────────────────────

export const getBoxItems = (boxId: string): Promise<FirstAidItem[]> =>
  axiosInstance.get(`/FirstAid/boxes/${boxId}/items`).then(r => r.data?.items ?? r.data ?? [])

export const addItem = (boxId: string, data: AddItemPayload): Promise<FirstAidItem> =>
  axiosInstance.post(`/FirstAid/boxes/${boxId}/items`, data).then(r => r.data)

export const updateItem = (id: string, data: AddItemPayload): Promise<FirstAidItem> =>
  axiosInstance.put(`/FirstAid/items/${id}`, { id, ...data }).then(r => r.data)

export const deleteItem = (id: string): Promise<void> =>
  axiosInstance.delete(`/FirstAid/items/${id}`).then(() => undefined)

export const restockItem = (id: string, data: RestockPayload): Promise<FirstAidItem> =>
  axiosInstance.post(`/FirstAid/items/${id}/restock`, data).then(r => r.data)

// ─── Usages ───────────────────────────────────────────────────────────────────

export const getBoxUsages = (boxId: string): Promise<FirstAidUsage[]> =>
  axiosInstance.get(`/FirstAid/boxes/${boxId}/usages`).then(r => r.data?.items ?? r.data ?? [])

export const recordUsage = (data: RecordUsagePayload): Promise<FirstAidUsage> =>
  axiosInstance.post('/FirstAid/usages', data).then(r => r.data)

// ─── Alerts ───────────────────────────────────────────────────────────────────

export const getAlerts = (boxId?: string): Promise<FirstAidAlert[]> =>
  axiosInstance.get('/FirstAid/alerts', { params: boxId ? { boxId } : {} }).then(r => r.data?.items ?? r.data ?? [])

export const resolveAlert = (id: string, data: ResolveAlertPayload): Promise<void> =>
  axiosInstance.post(`/FirstAid/alerts/${id}/resolve`, data).then(() => undefined)

// ─── Statistics ───────────────────────────────────────────────────────────────

export const getStatistics = (): Promise<FirstAidStatistics> =>
  axiosInstance.get('/FirstAid/statistics').then(r => r.data)

// ─── Item Catalog ─────────────────────────────────────────────────────────────

export interface ItemCatalog {
  id: string
  name: string
  nameAr: string
}

export interface CreateItemCatalogPayload {
  name: string
  nameAr: string
}

export const getItemsCatalogDropdown = (): Promise<ItemCatalog[]> =>
  axiosInstance.get('/FirstAid/items/all/dropdown').then(r => r.data ?? [])

export const createItemCatalog = (data: CreateItemCatalogPayload): Promise<ItemCatalog> =>
  axiosInstance.post('/FirstAid/items', data).then(r => r.data)

export const updateItemCatalog = (id: string, data: CreateItemCatalogPayload): Promise<ItemCatalog> =>
  axiosInstance.put(`/FirstAid/items/${id}`, { id, ...data }).then(r => r.data)

export const deleteItemCatalog = (id: string): Promise<void> =>
  axiosInstance.delete(`/FirstAid/items/${id}`).then(() => undefined)

// ─── Paged Responses ─────────────────────────────────────────────────────────

export interface PagedResponse<T> {
  items: T[]
  totalCount: number
  pageNumber: number
  pageSize: number
  totalPages: number
}

export const getBoxesPaged = (params: {
  pageNumber?: number
  pageSize?: number
  searchTerm?: string
  isActive?: boolean
}): Promise<PagedResponse<FirstAidBox>> =>
  axiosInstance.get('/FirstAid/boxes/paged', { params }).then(r => r.data)

export const getBoxItemsPaged = (
  boxId: string,
  params: { pageNumber?: number; pageSize?: number; searchTerm?: string }
): Promise<PagedResponse<FirstAidItem>> =>
  axiosInstance.get(`/FirstAid/boxes/${boxId}/items/paged`, { params }).then(r => r.data)

export const getUsagesPaged = (params: {
  pageNumber?: number
  pageSize?: number
  boxId?: string
  searchTerm?: string
}): Promise<PagedResponse<FirstAidUsage>> =>
  axiosInstance.get('/FirstAid/usages/paged', { params }).then(r => r.data)

export const getAlertsPaged = (params: {
  pageNumber?: number
  pageSize?: number
  boxId?: string
  searchTerm?: string
}): Promise<PagedResponse<FirstAidAlert>> =>
  axiosInstance.get('/FirstAid/alerts/paged', { params }).then(r => r.data)

export const getItemsCatalogPaged = (params: {
  pageNumber?: number
  pageSize?: number
  searchTerm?: string
}): Promise<PagedResponse<ItemCatalog>> =>
  axiosInstance.get('/FirstAid/items/all/paged', { params }).then(r => r.data)
