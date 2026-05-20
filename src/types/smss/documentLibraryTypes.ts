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
  uploadedById: string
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
  categoryNameAr?: string
  usageCount: number
}

export interface CategoryStat {
  categoryId: string
  categoryName: string
  categoryNameAr?: string
  documentCount: number
  totalSize: number
}

export interface LibraryPickerItem {
  id: string
  fileName: string
  fileNameAr?: string
  fileUrl: string
  fileType: string
  fileTypeName: DocumentFileType
  categoryName: string
  categoryNameAr?: string
  description: string
  fileSize: number
  fileSizeFormatted: string
  usageCount: number
}

export interface LibraryPickerSearchPayload {
  searchTerm?: string
  categoryId?: string
  fileType?: DocumentFileType | ''
  page: number
  pageSize: number
}

export interface LibraryPickerResult {
  items: LibraryPickerItem[]
  totalCount: number
  page: number
  pageSize: number
  totalPages: number
}

export interface TrackDocumentPayload {
  libraryDocumentId: string
  sourceModule: string
  sourceId?: string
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
