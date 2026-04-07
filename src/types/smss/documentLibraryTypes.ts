export interface DocumentCategory {
  id: string
  name: string
  nameAr: string
  displayOrder: number
  parentCategoryId?: string | null
  subCategories?: DocumentCategory[]
  documentsCount?: number
}

export interface CreateCategoryPayload {
  name: string
  nameAr: string
  parentCategoryId?: string | null
  displayOrder?: number
}

export interface UpdateCategoryPayload {
  name: string
  nameAr: string
  parentCategoryId?: string | null
  displayOrder?: number
}
