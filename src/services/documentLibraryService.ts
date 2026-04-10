import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import axiosInstance from '@/libs/axios'

import type {
  DocumentCategory,
  CreateCategoryPayload,
  UpdateCategoryPayload,
  LibraryStatistics,
  LibraryDocument,
  UploadDocumentPayload,
  UpdateDocumentPayload,
  LibraryPickerSearchPayload,
  LibraryPickerResult,
  TrackDocumentPayload
} from '@/types/smss/documentLibraryTypes'

export const getCategoriesTree = async (): Promise<DocumentCategory[]> => {
  try {
    const response = await axiosInstance.get(ENDPOINT_PATHS.documentLibrary.categories.tree)

    return response.data
  } catch (error: any) {
    throw error
  }
}

export const createCategory = async (payload: CreateCategoryPayload): Promise<DocumentCategory> => {
  const response = await axiosInstance.post(ENDPOINT_PATHS.documentLibrary.categories.base, payload)

  return response.data
}

export const updateCategory = async (id: string, payload: UpdateCategoryPayload): Promise<DocumentCategory> => {
  const response = await axiosInstance.put(ENDPOINT_PATHS.documentLibrary.categories.byId(id), { ...payload, id })

  return response.data
}

export const deleteCategory = async (id: string): Promise<void> => {
  await axiosInstance.delete(ENDPOINT_PATHS.documentLibrary.categories.byId(id))
}

export const getLibraryStatistics = async (): Promise<LibraryStatistics> => {
  const response = await axiosInstance.get(ENDPOINT_PATHS.documentLibrary.statistics)

  return response.data
}

export const getDocuments = async (): Promise<LibraryDocument[]> => {
  const response = await axiosInstance.get(ENDPOINT_PATHS.documentLibrary.documents.base)

  return response.data
}

export const uploadDocument = async (payload: UploadDocumentPayload): Promise<LibraryDocument> => {
  const form = new FormData()

  form.append('File', payload.file)
  form.append('categoryId', payload.categoryId)
  form.append('description', payload.description)
  payload.tags.forEach((tag, i) => form.append(`tags[${i}]`, tag))

  const response = await axiosInstance.post(ENDPOINT_PATHS.documentLibrary.documents.base, form, {
    headers: { 'Content-Type': undefined }
  })

  return response.data
}

export const updateDocument = async (id: string, payload: UpdateDocumentPayload): Promise<LibraryDocument> => {
  const response = await axiosInstance.put(ENDPOINT_PATHS.documentLibrary.documents.byId(id), { ...payload, id })

  return response.data
}

export const deleteDocument = async (id: string): Promise<void> => {
  await axiosInstance.delete(ENDPOINT_PATHS.documentLibrary.documents.byId(id))
}

export const getDocumentDownloadUrl = (id: string): string => {
  return `${process.env.NEXT_PUBLIC_API_URL ?? ''}${ENDPOINT_PATHS.documentLibrary.documents.download(id)}`
}

export const downloadDocumentAsBlob = async (id: string): Promise<{ blob: Blob; filename: string }> => {
  const response = await axiosInstance.get(ENDPOINT_PATHS.documentLibrary.documents.download(id), {
    responseType: 'blob'
  })

  const contentType: string = response.headers['content-type'] ?? ''

  if (contentType.includes('application/json')) {
    const text = await (response.data as Blob).text()
    const json = JSON.parse(text)

    throw new Error(json.message || 'File not found')
  }

  const disposition: string = response.headers['content-disposition'] ?? ''
  const match = disposition.match(/filename\*?=(?:UTF-8''|")?([^";\n]+)/i)
  const filename = match ? decodeURIComponent(match[1].trim()) : `document-${id}`

  return { blob: response.data, filename }
}

export const pickerSearch = async (payload: LibraryPickerSearchPayload): Promise<LibraryPickerResult> => {
  const response = await axiosInstance.post(ENDPOINT_PATHS.documentLibrary.picker.search, payload)

  return response.data
}

export const trackDocumentUsage = async (payload: TrackDocumentPayload): Promise<void> => {
  await axiosInstance.post(ENDPOINT_PATHS.documentLibrary.documents.track(payload.libraryDocumentId), {
    libraryDocumentId: payload.libraryDocumentId,
    sourceModule: payload.sourceModule,
    sourceId: payload.sourceId
  })
}

export const downloadDocumentAsBlob = async (id: string): Promise<{ blob: Blob; filename: string }> => {
  const response = await axiosInstance.get(ENDPOINT_PATHS.documentLibrary.documents.download(id), {
    responseType: 'blob'
  })

  const contentType: string = response.headers['content-type'] ?? ''

  if (contentType.includes('application/json')) {
    const text = await (response.data as Blob).text()
    const json = JSON.parse(text)

    throw new Error(json.message || 'File not found')
  }

  const disposition: string = response.headers['content-disposition'] ?? ''
  const match = disposition.match(/filename\*?=(?:UTF-8''|")?([^";\n]+)/i)
  const filename = match ? decodeURIComponent(match[1].trim()) : `document-${id}`

  return { blob: response.data, filename }
}

export const pickerSearch = async (payload: LibraryPickerSearchPayload): Promise<LibraryPickerResult> => {
  const response = await axiosInstance.post(ENDPOINT_PATHS.documentLibrary.picker.search, payload)

  return response.data
}

export const trackDocumentUsage = async (payload: TrackDocumentPayload): Promise<void> => {
  await axiosInstance.post(ENDPOINT_PATHS.documentLibrary.documents.track(payload.libraryDocumentId), {
    libraryDocumentId: payload.libraryDocumentId,
    sourceModule: payload.sourceModule,
    sourceId: payload.sourceId
  })
}
