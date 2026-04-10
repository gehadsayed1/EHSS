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

export type DocumentFileType = 'PDF' | 'Word' | 'Excel' | 'Image' | 'Video' | 'Other'

export interface LibraryDocument {
  id: string
  fileName: string
  fileNameAr?: string
  description: string
  descriptionAr?: string
  categoryId: string
  categoryName: string
  categoryNameAr?: string
  fileType: number
  fileTypeName: DocumentFileType
  fileSizeFormatted: string
  tags?: string[]
  usageCount: number
  uploadedByName: string
  uploadedAt: string
}

export interface UploadDocumentPayload {
  categoryId: string
  description: string
  tags: string[]
  file: File
}

export interface UpdateDocumentPayload {
  categoryId: string
  description: string
  tags: string[]
}

export interface MostUsedDocument {
  id: string
  fileName: string
  fileNameAr?: string
  categoryName: string
  usageCount: number
}

export interface CategoryStat {
  categoryId: string
  categoryName: string
  documentCount: number
  totalSize: number
}

export interface LibraryStatistics {
  totalCategories: number
  activeCategories: number
  totalDocuments: number
  totalStorageSizeFormatted: string
  imagesCount: number
  videosCount: number
  pdfCount: number
  wordCount: number
  excelCount: number
  otherCount: number
  totalUsages: number
  mostUsedDocuments: MostUsedDocument[]
  categoryStats: CategoryStat[]
}
